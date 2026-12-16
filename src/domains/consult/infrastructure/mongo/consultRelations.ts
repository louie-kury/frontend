import { setDefaultResultOrder } from 'node:dns';
import { setDefaultAutoSelectFamily } from 'node:net';
import { MongoClient } from 'mongodb';

setDefaultResultOrder('ipv4first');
setDefaultAutoSelectFamily(false);

type BlockDoc = {
  ownerAccountId: string;
  ownerVetUuid: string;
  otherAccountId: string;
  otherVetUuid: string;
  createdAt: Date;
};

type RatingDoc = {
  requestUuid: string;
  raterAccountId: string;
  role: 'caregiver' | 'vet';
  targetAccountId: string;
  targetVetUuid: string;
  score: number;
  note: string;
  createdAt: Date;
  updatedAt: Date;
};

const globalMongo = globalThis as typeof globalThis & { consultRelationsMongo?: MongoClient };
const indexes = { ready: null as Promise<void> | null };

function usesTls(url: string) {
  return url.startsWith('mongodb+srv://') || /(?:^|[?&])(?:tls|ssl)=true(?:&|$)/i.test(url);
}

function mongo() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL');
  if (!globalMongo.consultRelationsMongo) {
    globalMongo.consultRelationsMongo = new MongoClient(url, {
      serverSelectionTimeoutMS: 8000,
      autoSelectFamily: false,
      family: 4,
      tls: usesTls(url),
    });
  }
  return globalMongo.consultRelationsMongo;
}

async function database() {
  const client = mongo();
  await client.connect();
  const db = client.db();
  if (!indexes.ready) {
    indexes.ready = Promise.all([
      db
        .collection('consult_blocks')
        .createIndex({ ownerAccountId: 1, otherAccountId: 1 }, { unique: true }),
      db
        .collection('consult_ratings')
        .createIndex({ requestUuid: 1, raterAccountId: 1 }, { unique: true }),
      db
        .collection('consult_reports')
        .createIndex({ requestUuid: 1, reporterAccountId: 1 }, { unique: true }),
    ]).then(() => undefined);
  }
  await indexes.ready;
  return db;
}

function coordinate(value: unknown) {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function stampMatchContext(
  requestUuid: string,
  input: { userLat: number | null; userLng: number | null; criteria: string },
) {
  if (!requestUuid) return;
  const db = await database();
  await db.collection('consult_rooms').updateOne(
    { requestUuid },
    {
      $set: {
        userLat: input.userLat,
        userLng: input.userLng,
        criteria: input.criteria,
      },
    },
  );
}

export async function readMatchContexts(requestUuids: string[]) {
  const found = new Map<
    string,
    { userLat: number | null; userLng: number | null; criteria: string }
  >();
  if (requestUuids.length === 0) return found;
  const db = await database();
  const rows = await db
    .collection('consult_rooms')
    .find(
      { requestUuid: { $in: requestUuids } },
      { projection: { requestUuid: 1, userLat: 1, userLng: 1, criteria: 1 } },
    )
    .toArray();
  for (const row of rows) {
    const requestUuid = typeof row.requestUuid === 'string' ? row.requestUuid : '';
    if (!requestUuid) continue;
    found.set(requestUuid, {
      userLat: coordinate(row.userLat),
      userLng: coordinate(row.userLng),
      criteria: typeof row.criteria === 'string' ? row.criteria : '',
    });
  }
  return found;
}

export async function blockedVetUuids(accountId: string) {
  if (!accountId) return [];
  const db = await database();
  const rows = await db
    .collection<BlockDoc>('consult_blocks')
    .find({ $or: [{ ownerAccountId: accountId }, { otherAccountId: accountId }] })
    .toArray();
  const blocked = new Set<string>();
  for (const row of rows) {
    if (row.ownerAccountId === accountId && row.otherVetUuid) blocked.add(row.otherVetUuid);
    if (row.otherAccountId === accountId && row.ownerVetUuid) blocked.add(row.ownerVetUuid);
  }
  return [...blocked];
}

export async function averageVetRatings(vetUuids: string[]) {
  const scores = new Map<string, number>();
  const ids = vetUuids.filter(Boolean);
  if (ids.length === 0) return scores;
  const db = await database();
  const rows = await db
    .collection<RatingDoc>('consult_ratings')
    .aggregate<{ _id: string; avg: number }>([
      { $match: { role: 'caregiver', targetVetUuid: { $in: ids } } },
      { $group: { _id: '$targetVetUuid', avg: { $avg: '$score' } } },
    ])
    .toArray();
  for (const row of rows) {
    if (row._id && Number.isFinite(row.avg)) scores.set(row._id, row.avg);
  }
  return scores;
}

export async function saveConsultRating(input: {
  requestUuid: string;
  raterAccountId: string;
  role: 'caregiver' | 'vet';
  targetAccountId: string;
  targetVetUuid: string;
  score: number;
  note: string;
}) {
  const score = Math.round(input.score);
  if (!input.requestUuid || !input.raterAccountId || score < 1 || score > 5) {
    return { ok: false as const };
  }
  const db = await database();
  const now = new Date();
  await db.collection<RatingDoc>('consult_ratings').updateOne(
    { requestUuid: input.requestUuid, raterAccountId: input.raterAccountId },
    {
      $set: {
        role: input.role,
        targetAccountId: input.targetAccountId,
        targetVetUuid: input.targetVetUuid,
        score,
        note: input.note.slice(0, 200),
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
  return { ok: true as const };
}

export async function saveConsultReport(input: {
  requestUuid: string;
  reporterAccountId: string;
  targetAccountId: string;
  reason: string;
}) {
  const reason = input.reason.trim().slice(0, 200);
  if (!input.requestUuid || !input.reporterAccountId || !reason) return { ok: false as const };
  const db = await database();
  await db.collection('consult_reports').updateOne(
    { requestUuid: input.requestUuid, reporterAccountId: input.reporterAccountId },
    {
      $set: { targetAccountId: input.targetAccountId, reason, updatedAt: new Date() },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
  return { ok: true as const };
}

export async function saveConsultBlock(input: {
  ownerAccountId: string;
  ownerVetUuid: string;
  otherAccountId: string;
  otherVetUuid: string;
}) {
  if (
    !input.ownerAccountId ||
    !input.otherAccountId ||
    input.ownerAccountId === input.otherAccountId
  ) {
    return { ok: false as const };
  }
  const db = await database();
  await db.collection<BlockDoc>('consult_blocks').updateOne(
    { ownerAccountId: input.ownerAccountId, otherAccountId: input.otherAccountId },
    {
      $set: { ownerVetUuid: input.ownerVetUuid, otherVetUuid: input.otherVetUuid },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  );
  return { ok: true as const };
}
