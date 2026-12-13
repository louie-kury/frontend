import { Kafka, logLevel, type Producer } from 'kafkajs';
import {
  MongoClient,
  type ChangeStream,
  type ChangeStreamDocument,
  type Collection,
  type Document,
} from 'mongodb';

export const MATCH_CONSULT_TOPIC = 'matching.consult.v1';

const OFFSET_ID = 'consult_rooms';
const STATUSES = ['queued', 'waiting', 'open', 'cancelled', 'ended'] as const;

type MatchStatus = (typeof STATUSES)[number];

type RoomDoc = {
  _id?: unknown;
  requestUuid?: string;
  status?: string;
  petName?: string;
  symptoms?: string;
  method?: string;
  vetUuid?: string;
  vetAccountId?: string;
  vetName?: string;
  hospitalName?: string;
};

const EVENT_TYPES: Record<MatchStatus, string> = {
  queued: 'ConsultMatchWaiting',
  waiting: 'ConsultMatchWaiting',
  open: 'ConsultMatchOpened',
  cancelled: 'ConsultMatchCancelled',
  ended: 'ConsultMatchEnded',
};

type OffsetDoc = {
  _id: string;
  token?: unknown;
  updatedAt?: Date;
};

type CdcState = { ready: Promise<void> };
type MatchListener = (requestUuid: string) => void;

function cdcState() {
  return globalThis as typeof globalThis & {
    matchCdc?: CdcState;
    matchListeners?: Set<MatchListener>;
  };
}

export function subscribeMatchUpdates(listener: MatchListener) {
  const state = cdcState();
  if (!state.matchListeners) state.matchListeners = new Set();
  state.matchListeners.add(listener);
  return () => state.matchListeners?.delete(listener);
}

function notifyMatchUpdate(requestUuid: string) {
  for (const listener of cdcState().matchListeners ?? []) listener(requestUuid);
}

function brokers() {
  return (process.env.KAFKA_BOOTSTRAP_SERVERS || '192.168.10.137:9092')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function text(value: unknown) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'toString' in value) return String(value);
  return '';
}

function eventId(value: unknown) {
  if (value && typeof value === 'object' && '_data' in value && typeof value._data === 'string')
    return value._data;
  if (typeof value === 'string') return value;
  return text(value);
}

function isResumeError(error: unknown) {
  const code = typeof error === 'object' && error && 'code' in error ? Number(error.code) : 0;
  return code === 136 || code === 280 || code === 286;
}

function roomDocument(change: ChangeStreamDocument<RoomDoc>) {
  if (
    change.operationType === 'insert' ||
    change.operationType === 'update' ||
    change.operationType === 'replace'
  ) {
    return change.fullDocument;
  }
  return undefined;
}

function changedStatus(change: ChangeStreamDocument<RoomDoc>) {
  if (
    change.operationType !== 'insert' &&
    change.operationType !== 'update' &&
    change.operationType !== 'replace'
  ) {
    return '';
  }
  const status = change.fullDocument?.status ?? '';
  if (
    change.operationType === 'update' &&
    !Object.prototype.hasOwnProperty.call(change.updateDescription?.updatedFields ?? {}, 'status')
  ) {
    return '';
  }
  return status;
}

function statusOf(change: ChangeStreamDocument<RoomDoc>): MatchStatus | null {
  const status = changedStatus(change);
  if (!STATUSES.includes(status as MatchStatus)) return null;
  return status as MatchStatus;
}

async function promoteAfter(status: string) {
  if (status !== 'queued' && status !== 'ended' && status !== 'cancelled') return;
  try {
    const { promoteQueuedMatches } = await import('../prisma/matchStore');
    await promoteQueuedMatches();
  } catch {
    // 대기열 승격은 다음 상담 조회에서 다시 시도한다.
  }
}

export function startMatchCdcPublisher() {
  const state = cdcState();
  if (state.matchCdc) return state.matchCdc.ready;
  let resolveReady = () => undefined as void;
  let rejectReady = (_error: unknown) => undefined as void;
  const ready = new Promise<void>((resolve, reject) => {
    resolveReady = resolve;
    rejectReady = reject;
  });
  state.matchCdc = { ready };
  void watchLoop(resolveReady, rejectReady);
  return ready;
}

async function watchLoop(resolveReady: () => void, rejectReady: (error: unknown) => void) {
  let opened = false;
  let useToken = true;
  for (;;) {
    try {
      await watchOnce(useToken, () => {
        if (opened) return;
        opened = true;
        resolveReady();
      });
      useToken = true;
    } catch (error) {
      if (!opened && useToken && isResumeError(error)) {
        useToken = false;
        continue;
      }
      if (!opened) {
        delete cdcState().matchCdc;
        rejectReady(error);
        return;
      }
      if (isResumeError(error)) useToken = false;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

async function watchOnce(useToken: boolean, markOpen: () => void) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL이 없습니다.');
  const mongo = new MongoClient(url);
  const kafka = new Kafka({
    clientId: 'matching-cdc',
    brokers: brokers(),
    logLevel: logLevel.NOTHING,
  });
  const producer = kafka.producer();
  await mongo.connect();
  await producer.connect();
  try {
    const db = mongo.db();
    const rooms = db.collection<RoomDoc>('consult_rooms');
    const offsets = db.collection<OffsetDoc>('match_cdc_offsets');
    const saved = useToken ? await offsets.findOne({ _id: OFFSET_ID }) : null;
    const token = saved && typeof saved.token === 'object' ? (saved.token as Document) : undefined;
    const stream = rooms.watch(
      [{ $match: { operationType: { $in: ['insert', 'update', 'replace'] } } }],
      {
        fullDocument: 'updateLookup',
        ...(token ? { resumeAfter: token } : {}),
      },
    );
    const reading = readStream(stream, producer, offsets);
    try {
      await Promise.race([
        waitForLive(stream),
        reading.then(() => {
          throw new Error('매칭 변경 스트림이 바로 닫혔습니다.');
        }),
      ]);
      markOpen();
      console.info('매칭 변경 스트림을 구독했습니다.');
      await reading;
    } finally {
      await stream.close().catch(() => undefined);
    }
  } finally {
    await producer.disconnect().catch(() => undefined);
    await mongo.close().catch(() => undefined);
  }
}

function waitForLive(stream: ChangeStream<RoomDoc>) {
  return new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve();
    };
    const timer = setTimeout(() => finish(), 2500);
    stream.once('resumeTokenChanged', () => {
      clearTimeout(timer);
      finish();
    });
    stream.once('error', (error) => {
      clearTimeout(timer);
      finish(error);
    });
  });
}

async function readStream(
  stream: ChangeStream<RoomDoc>,
  producer: Producer,
  offsets: Collection<OffsetDoc>,
) {
  await new Promise<void>((resolve, reject) => {
    let chain = Promise.resolve();
    let settled = false;
    const finish = (error?: unknown) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve();
    };
    stream.on('error', (error) => finish(error));
    stream.on('close', () => finish());
    stream.on('change', (change) => {
      chain = chain
        .then(async () => {
          const room = roomDocument(change);
          const requestUuid = room?.requestUuid?.trim() ?? '';
          const rawStatus = changedStatus(change);
          if (requestUuid && rawStatus) notifyMatchUpdate(requestUuid);
          if (requestUuid) await promoteAfter(rawStatus);
          const status = statusOf(change);
          if (!status || !requestUuid) {
            if (requestUuid && rawStatus) {
              await offsets.updateOne(
                { _id: OFFSET_ID },
                { $set: { token: change._id, updatedAt: new Date() } },
                { upsert: true },
              );
            }
            return;
          }
          const event = {
            event_id: eventId(change._id),
            event_type: EVENT_TYPES[status],
            aggregate_uuid: requestUuid,
            occurred_at: new Date().toISOString(),
            payload: {
              request_uuid: requestUuid,
              room_id: text(room?._id),
              status,
              pet_name: room?.petName ?? '',
              symptoms: room?.symptoms ?? '',
              method: room?.method ?? 'chat',
              vet_uuid: room?.vetUuid ?? '',
              vet_account_id: room?.vetAccountId ?? '',
              vet_name: room?.vetName ?? '',
              hospital_name: room?.hospitalName ?? '',
            },
          };
          await producer.send({
            topic: MATCH_CONSULT_TOPIC,
            messages: [{ key: requestUuid, value: JSON.stringify(event) }],
          });
          await offsets.updateOne(
            { _id: OFFSET_ID },
            { $set: { token: change._id, updatedAt: new Date() } },
            { upsert: true },
          );
        })
        .catch((error) => finish(error));
    });
  });
}
