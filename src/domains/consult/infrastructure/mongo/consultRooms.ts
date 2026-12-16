import { setDefaultResultOrder } from 'node:dns';
import { setDefaultAutoSelectFamily } from 'node:net';
import { MongoClient, ObjectId, type Document } from 'mongodb';

setDefaultResultOrder('ipv4first');
setDefaultAutoSelectFamily(false);

const globalMongo = globalThis as typeof globalThis & { consultRoomMongo?: MongoClient };

export type StoredRoom = {
  id: string;
  requestUuid: string;
  accountId: string;
  petId: string;
  method: string;
  status: string;
  petName: string | null;
  symptoms: string | null;
  vetUuid: string | null;
  vetAccountId: string | null;
  vetName: string | null;
  vetSpecialty: string | null;
  desiredDepartment: string | null;
  declinedVetUuids: string[];
  hospitalUuid: string | null;
  hospitalName: string | null;
  hospitalAddress: string | null;
  openedAt: Date;
  endedAt: Date | null;
  updatedAt: Date;
};

export type StoredChatMessage = {
  id: string;
  sender: string;
  body: string;
  mediaKind: string | null;
  mediaName: string | null;
  createdAt: Date;
};

function usesTls(url: string) {
  return url.startsWith('mongodb+srv://') || /(?:^|[?&])(?:tls|ssl)=true(?:&|$)/i.test(url);
}

function client() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL');
  if (!globalMongo.consultRoomMongo) {
    globalMongo.consultRoomMongo = new MongoClient(url, {
      serverSelectionTimeoutMS: 8000,
      autoSelectFamily: false,
      family: 4,
      tls: usesTls(url),
    });
  }
  return globalMongo.consultRoomMongo;
}

async function rooms() {
  const mongo = client();
  await mongo.connect();
  return mongo.db().collection('consult_rooms');
}

async function messages() {
  const mongo = client();
  await mongo.connect();
  return mongo.db().collection('consult_messages');
}

async function typing() {
  const mongo = client();
  await mongo.connect();
  return mongo.db().collection('consult_typing');
}

function text(value: unknown) {
  return typeof value === 'string' ? value : null;
}

function objectId(value: string) {
  if (!ObjectId.isValid(value)) return null;
  const id = new ObjectId(value);
  return id.toHexString() === value ? id : null;
}

function roomOf(doc: Document): StoredRoom {
  const id = doc._id instanceof ObjectId ? doc._id.toHexString() : String(doc._id ?? '');
  return {
    id,
    requestUuid: text(doc.requestUuid) ?? '',
    accountId: text(doc.accountId) ?? '',
    petId: text(doc.petId) ?? '',
    method: text(doc.method) ?? 'chat',
    status: text(doc.status) ?? '',
    petName: text(doc.petName),
    symptoms: text(doc.symptoms),
    vetUuid: text(doc.vetUuid),
    vetAccountId: text(doc.vetAccountId),
    vetName: text(doc.vetName),
    vetSpecialty: text(doc.vetSpecialty),
    desiredDepartment: text(doc.desiredDepartment),
    declinedVetUuids: Array.isArray(doc.declinedVetUuids)
      ? doc.declinedVetUuids.filter((item): item is string => typeof item === 'string')
      : [],
    hospitalUuid: text(doc.hospitalUuid),
    hospitalName: text(doc.hospitalName),
    hospitalAddress: text(doc.hospitalAddress),
    openedAt: doc.openedAt instanceof Date ? doc.openedAt : new Date(),
    endedAt: doc.endedAt instanceof Date ? doc.endedAt : null,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt : new Date(),
  };
}

function messageOf(doc: Document): StoredChatMessage {
  const id = doc._id instanceof ObjectId ? doc._id.toHexString() : String(doc._id ?? '');
  return {
    id,
    sender: text(doc.sender) ?? '',
    body: text(doc.body) ?? '',
    mediaKind: text(doc.mediaKind),
    mediaName: text(doc.mediaName),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt : new Date(),
  };
}

const roomIndex = { ready: null as Promise<void> | null };

function rankRoom(doc: Document) {
  return (text(doc.vetAccountId) ? 4 : 0) + (text(doc.vetUuid) ? 2 : 0) + (text(doc.vetName) ? 1 : 0);
}

async function collapseRequestRooms(requestUuid?: string) {
  const collection = await rooms();
  const filter = requestUuid ? { requestUuid } : {};
  const docs = await collection.find(filter).toArray();
  const groups = new Map<string, Document[]>();
  for (const doc of docs) {
    const key = text(doc.requestUuid);
    if (!key || doc._id == null) continue;
    const list = groups.get(key) ?? [];
    list.push(doc);
    groups.set(key, list);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const keeper = [...list].sort((left, right) => {
      const score = rankRoom(right) - rankRoom(left);
      if (score !== 0) return score;
      const leftAt = left.openedAt instanceof Date ? left.openedAt.getTime() : 0;
      const rightAt = right.openedAt instanceof Date ? right.openedAt.getTime() : 0;
      return leftAt - rightAt;
    })[0];
    const extras = list.filter((doc) => String(doc._id) !== String(keeper._id));
    const extraIds = extras.map((doc) => doc._id);
    const messageStore = await messages();
    await messageStore.updateMany(
      { roomId: { $in: [...extraIds, ...extraIds.map((id) => String(id))] } },
      { $set: { roomId: keeper._id } },
    );
    await collection.deleteMany({ _id: { $in: extraIds } });
  }
}

function ensureRoomIndex() {
  if (!roomIndex.ready) {
    roomIndex.ready = collapseRequestRooms()
      .then(() => rooms())
      .then((collection) => collection.createIndex({ requestUuid: 1 }, { unique: true }))
      .then(() => undefined)
      .catch(() => undefined);
  }
  return roomIndex.ready;
}

export async function findConsultRoomByRequest(requestUuid: string) {
  if (!requestUuid) return null;
  await collapseRequestRooms(requestUuid);
  const doc = await (await rooms()).findOne({ requestUuid });
  return doc ? roomOf(doc) : null;
}

export async function findConsultRoomById(roomId: string) {
  const id = objectId(roomId);
  if (!id) return null;
  const doc = await (await rooms()).findOne({ _id: id });
  return doc ? roomOf(doc) : null;
}

export async function createConsultRoom(
  data: {
    requestUuid: string;
    accountId: string;
    petId: string;
    method: string;
    status: string;
  } & Record<string, string | undefined>,
) {
  const now = new Date();
  const fields = Object.fromEntries(Object.entries(data).filter((entry) => entry[1] !== undefined));
  await ensureRoomIndex();
  if (data.requestUuid) {
    const collection = await rooms();
    try {
      const saved = await collection.findOneAndUpdate(
        { requestUuid: data.requestUuid },
        {
          $setOnInsert: {
            ...fields,
            declinedVetUuids: [],
            openedAt: now,
            updatedAt: now,
          },
        },
        { upsert: true, returnDocument: 'after' },
      );
      const doc =
        saved && typeof saved === 'object' && '_id' in saved
          ? (saved as Document)
          : (saved as { value?: Document } | null)?.value;
      if (doc?._id) {
        const room = roomOf(doc);
        const fill: Record<string, string> = {};
        for (const key of [
          'vetUuid',
          'vetAccountId',
          'vetName',
          'vetSpecialty',
          'hospitalUuid',
          'hospitalName',
          'hospitalAddress',
        ] as const) {
          const value = data[key];
          if (value && !room[key]) fill[key] = value;
        }
        if (Object.keys(fill).length === 0) return room;
        await collection.updateOne({ _id: doc._id }, { $set: { ...fill, updatedAt: now } });
        const next = await collection.findOne({ _id: doc._id });
        return next ? roomOf(next) : room;
      }
    } catch {
      const existing = await findConsultRoomByRequest(data.requestUuid);
      if (existing) return existing;
    }
  }
  const result = await (
    await rooms()
  ).insertOne({
    ...fields,
    declinedVetUuids: [],
    openedAt: now,
    updatedAt: now,
  });
  const doc = await (await rooms()).findOne({ _id: result.insertedId });
  if (!doc) throw new Error('상담 방을 만들지 못했습니다.');
  return roomOf(doc);
}

export async function updateConsultRoom(
  where: { id?: string; requestUuid?: string; status?: string },
  data: Record<string, string | Date | null | undefined>,
) {
  const filter: Document = {};
  if (where.id) {
    const id = objectId(where.id);
    if (!id) return 0;
    filter._id = id;
  }
  if (where.requestUuid) filter.requestUuid = where.requestUuid;
  if (where.status) filter.status = where.status;
  if (Object.keys(filter).length === 0) return 0;
  const fields = Object.fromEntries(Object.entries(data).filter((entry) => entry[1] !== undefined));
  const result = await (
    await rooms()
  ).updateMany(filter, {
    $set: { ...fields, updatedAt: new Date() },
  });
  return result.modifiedCount;
}

export async function listConsultMessages(roomId: string) {
  const id = objectId(roomId);
  if (!id) return [];
  const docs = await (
    await messages()
  )
    .find({ $or: [{ roomId: id }, { roomId }] })
    .sort({ createdAt: 1 })
    .toArray();
  return docs.map(messageOf);
}

export async function insertConsultMessage(
  roomId: string,
  input: { sender: string; body: string; mediaKind?: string; mediaName?: string },
) {
  const id = objectId(roomId);
  if (!id) return false;
  await (
    await messages()
  ).insertOne({
    roomId: id,
    sender: input.sender,
    body: input.body,
    mediaKind: input.mediaKind ?? null,
    mediaName: input.mediaName ?? null,
    createdAt: new Date(),
  });
  return true;
}

export async function setConsultTyping(roomId: string, role: 'caregiver' | 'vet', active: boolean) {
  const id = objectId(roomId);
  if (!id) return;
  await (
    await typing()
  ).updateOne(
    { roomId: id, role },
    { $set: { until: new Date(Date.now() + (active ? 2500 : 0)) } },
    { upsert: true },
  );
}

export async function consultPartnerTyping(roomId: string, partner: 'caregiver' | 'vet') {
  const id = objectId(roomId);
  if (!id) return false;
  const doc = await (await typing()).findOne({ roomId: id, role: partner });
  return doc?.until instanceof Date && doc.until.getTime() > Date.now();
}
