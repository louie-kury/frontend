import { readConsultDraft } from '@/domains/consult/application/consultService';
import { loadMatchedVeterinarian } from '@/domains/consult/infrastructure/spring/matchedVeterinarian';
import type { ConsultLive } from '@/domains/consult/domain/chat';
import { emptyConsultLive } from '@/domains/consult/domain/chat';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { findConsultRoomById } from '@/domains/consult/infrastructure/mongo/consultRooms';
import {
  addRoomMessage,
  closeConsultRoom,
  ensureConsultRoom,
  isConsultClosed,
  listRoomMessages,
  readRoomVet,
} from '@/domains/consult/infrastructure/prisma/chatStore';
import { releaseMatchAssignment } from '@/domains/consult/infrastructure/spring/matchAdapter';
import { readApiSession } from '@/lib/apiSession';

const unavailable = '상담 채팅 저장소에 연결하지 못했습니다.';

function liveFrom(
  room: {
    id: string;
    status: string;
    openedAt: Date;
    vetName: string | null;
    vetSpecialty: string | null;
    hospitalName: string | null;
    hospitalAddress: string | null;
  },
  messages: ConsultLive['messages'],
): ConsultLive {
  return {
    roomId: room.id,
    openedAt:
      room.openedAt instanceof Date ? room.openedAt.toISOString() : new Date().toISOString(),
    messages,
    vetName: room.vetName ?? '',
    vetField: room.vetSpecialty ?? '',
    clinic: room.hospitalName ?? '',
    clinicAddress: room.hospitalAddress ?? '',
    clinicPhone: '',
    ended: room.status === 'ended',
    error: '',
  };
}

export async function openConsultChat(draft: ConsultDraft): Promise<ConsultLive> {
  const session = await readApiSession().catch(() => null);
  const room = await ensureConsultRoom(draft, session?.accountId ?? '');
  const messages = await listRoomMessages(room.id).catch(() => []);
  const live = liveFrom(room, messages);
  if (live.vetName || live.clinic) return live;
  const remote = await Promise.race([
    loadMatchedVeterinarian(draft.requestUuid).catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
  ]);
  if (remote?.state !== 'matched') return live;
  return {
    ...live,
    vetName: remote.vetName || live.vetName,
    vetField: remote.specialty || live.vetField,
    clinic: remote.hospitalName || live.clinic,
    clinicAddress: remote.address || live.clinicAddress,
    clinicPhone: remote.phone || live.clinicPhone,
  };
}

export async function readConsultChat(roomId: string): Promise<ConsultLive> {
  const draft = await readConsultDraft();
  const room = await ensureConsultRoom(draft, (await readApiSession())?.accountId ?? '');
  if (!draft.requestUuid || room.requestUuid !== draft.requestUuid) {
    return { ...emptyConsultLive, error: '이 상담의 채팅을 볼 수 없습니다.' };
  }
  if (room.id !== roomId) {
    const posted = await findConsultRoomById(roomId).catch(() => null);
    if (posted && posted.requestUuid !== draft.requestUuid) {
      return { ...emptyConsultLive, error: '이 상담의 채팅을 볼 수 없습니다.' };
    }
  }
  return liveFrom(room, await listRoomMessages(room.id));
}

export async function sendConsultChatLine(input: {
  roomId: string;
  text: string;
  mediaKind?: 'image' | 'video';
  mediaName?: string;
}) {
  try {
    const live = await readConsultChat(input.roomId);
    if (live.error || !live.roomId) {
      return { ok: false as const, message: live.error || '상담 방을 찾지 못했습니다.' };
    }
    return await addRoomMessage(live.roomId, input);
  } catch {
    return { ok: false as const, message: unavailable };
  }
}

export async function consultRoomIsClosed(requestUuid: string) {
  return isConsultClosed(requestUuid);
}

export async function readConsultVet(requestUuid: string) {
  return readRoomVet(requestUuid);
}

export async function releaseFinishedConsult(requestUuid: string) {
  if (!requestUuid) return;
  await closeConsultRoom(requestUuid);
  await releaseMatchAssignment(requestUuid);
}

export async function finishConsultChat() {
  const draft = await readConsultDraft();
  await releaseFinishedConsult(draft.requestUuid);
}
