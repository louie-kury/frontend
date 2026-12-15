import { readConsultDraft } from '@/domains/consult/application/consultService';
import { findConsultRoomById } from '@/domains/consult/infrastructure/mongo/consultRooms';
import { readCallSignal, writeCallSignal } from '@/domains/consult/infrastructure/mongo/consultSignal';
import { ensureConsultRoom } from '@/domains/consult/infrastructure/prisma/chatStore';
import { readApiSession } from '@/lib/apiSession';
import { connection } from 'next/server';

async function allowed(roomId: string) {
  const draft = await readConsultDraft();
  if (!draft.requestUuid) return false;
  const session = await readApiSession();
  const room = await ensureConsultRoom(draft, session?.accountId ?? '');
  const posted = await findConsultRoomById(roomId).catch(() => null);
  return room.requestUuid === draft.requestUuid && (!posted || posted.requestUuid === draft.requestUuid);
}

export async function GET(_request: Request, context: { params: Promise<{ roomId: string }> }) {
  await connection();
  const { roomId } = await context.params;
  if (!(await allowed(roomId))) return Response.json({ message: '이 상담의 화상을 볼 수 없습니다.' }, { status: 403 });
  return Response.json(await readCallSignal(roomId));
}

export async function POST(request: Request, context: { params: Promise<{ roomId: string }> }) {
  await connection();
  const { roomId } = await context.params;
  if (!(await allowed(roomId))) return Response.json({ message: '이 상담의 화상을 볼 수 없습니다.' }, { status: 403 });
  const body = await request.json().catch(() => null);
  return Response.json(await writeCallSignal(roomId, 'caregiver', body));
}
