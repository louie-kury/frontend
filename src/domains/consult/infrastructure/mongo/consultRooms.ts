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

export async function findConsultRoomByRequest(requestUuid: string) {
  if (!requestUuid) return null;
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
