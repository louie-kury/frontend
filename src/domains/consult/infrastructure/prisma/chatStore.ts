import type { ConsultChatView } from '@/domains/consult/domain/chat';
import { consultPet } from '@/domains/consult/domain/catalog';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { chooseMatchVet } from '@/domains/consult/domain/matchRanking';
import { listAvailableVets } from '@/domains/consult/infrastructure/mysql/clinicDirectory';
import { promoteQueuedMatches } from '@/domains/consult/infrastructure/prisma/matchStore';
import { consultPrisma } from '@/domains/consult/infrastructure/prisma/client';

const clock = new Intl.DateTimeFormat('ko-KR', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'Asia/Seoul',
});

type StoredMessage = {
  id: string;
  sender: string;
  body: string;
  mediaKind: string | null;
  mediaName: string | null;
  createdAt: Date;
};

function viewMessage(message: StoredMessage): ConsultChatView {
  const mediaKind =
    message.mediaKind === 'image' || message.mediaKind === 'video' ? message.mediaKind : undefined;
  return {
    id: message.id,
    from: message.sender === 'vet' ? 'vet' : 'me',
    text: message.body,
    time: clock.format(message.createdAt),
    mediaKind,
    mediaName: message.mediaName || undefined,
  };
}

async function assignedVet(draft: ConsultDraft) {
  if (draft.requestUuid) {
    const match = await consultPrisma.consultRoom.findUnique({
      where: { requestUuid: draft.requestUuid },
    });
    if (
      match?.status === 'waiting' ||
      match?.status === 'queued' ||
      match?.status === 'cancelled'
    ) {
      return null;
    }
    if (match?.vetUuid) {
      return {
        vetUuid: match.vetUuid,
        vetName: match.vetName ?? undefined,
        vetSpecialty: match.vetSpecialty ?? undefined,
        hospitalUuid: match.hospitalUuid ?? undefined,
        hospitalName: match.hospitalName ?? undefined,
        hospitalAddress: match.hospitalAddress ?? undefined,
      };
    }
  }
  try {
    const vets = await listAvailableVets(draft.method);
    const match = chooseMatchVet({
      vets: vets.map((vet) => ({ ...vet, rating: 0 })),
      department: draft.department.trim(),
      declinedVetUuids: [],
      blockedVetUuids: [],
      busyVetUuids: [],
      userLat: draft.userLat,
      userLng: draft.userLng,
      criteria: draft.criteria,
    });
    if (!match) {
      return {};
    }
    return {
      vetUuid: match.vetUuid,
      vetName: match.vetName,
      vetSpecialty: match.specialty,
      hospitalUuid: match.hospitalUuid,
      hospitalName: match.hospitalName,
      hospitalAddress: match.address,
    };
  } catch {
    return {};
  }
}

export async function ensureConsultRoom(draft: ConsultDraft, accountId: string) {
  const petName = draft.petName || consultPet(draft.petId).name;
  const existing = await consultPrisma.consultRoom.findUnique({
    where: { requestUuid: draft.requestUuid },
  });
  if (existing?.status === 'cancelled') {
    throw new Error('취소된 상담에는 들어갈 수 없습니다.');
  }
  const assigned = await assignedVet(draft);
  if (!assigned) {
    throw new Error('수의사 매칭을 기다리고 있습니다.');
  }
  const profile = { petName, symptoms: draft.symptoms, ...assigned };
  if (existing) {
    if (existing.status !== 'open') {
      return existing;
    }
    const data = {
      ...(draft.method && existing.method !== draft.method ? { method: draft.method } : {}),
      ...(existing.petName ? {} : { petName }),
      ...(existing.symptoms ? {} : { symptoms: draft.symptoms }),
      ...(existing.vetUuid ? {} : profile),
    };
    if (Object.keys(data).length === 0) {
      return existing;
    }
    return consultPrisma.consultRoom.update({ where: { id: existing.id }, data });
  }
  try {
    return await consultPrisma.consultRoom.create({
      data: {
        requestUuid: draft.requestUuid,
        accountId: accountId || 'guest',
        petId: draft.petId,
        method: draft.method || 'chat',
        status: 'open',
        ...profile,
      },
    });
  } catch {
    const raced = await consultPrisma.consultRoom.findUnique({
      where: { requestUuid: draft.requestUuid },
    });
    if (!raced || raced.status === 'cancelled') {
      throw new Error(
        raced ? '취소된 상담에는 들어갈 수 없습니다.' : '상담 방을 만들지 못했습니다.',
      );
    }
    return raced;
  }
}

export async function listRoomMessages(roomId: string) {
  const messages = await consultPrisma.consultMessage.findMany({
    where: { roomId },
    orderBy: { createdAt: 'asc' },
  });
  return messages.map(viewMessage);
}

export async function addRoomMessage(
  roomId: string,
  input: { text: string; mediaKind?: 'image' | 'video'; mediaName?: string },
) {
  const room = await consultPrisma.consultRoom.findUnique({ where: { id: roomId } });
  if (!room) {
    return { ok: false as const, message: '상담 방을 찾지 못했습니다.' };
  }
  if (room.status !== 'open') {
    return { ok: false as const, message: '종료된 상담에는 메시지를 보낼 수 없습니다.' };
  }
  await consultPrisma.consultMessage.create({
    data: {
      roomId,
      sender: 'caregiver',
      body: input.text,
      mediaKind: input.mediaKind,
      mediaName: input.mediaName,
    },
  });
  return { ok: true as const, messages: await listRoomMessages(roomId) };
}

export async function isConsultClosed(requestUuid: string) {
  if (!requestUuid) {
    return false;
  }
  const room = await consultPrisma.consultRoom.findUnique({
    where: { requestUuid },
    select: { status: true },
  });
  return room?.status === 'ended' || room?.status === 'cancelled';
}

export async function readConsultFeed(roomId: string) {
  const room = await consultPrisma.consultRoom.findUnique({
    where: { id: roomId },
    select: { status: true },
  });
  return {
    messages: room?.status === 'cancelled' ? [] : await listRoomMessages(roomId),
    ended: room?.status === 'ended' || room?.status === 'cancelled',
    cancelled: room?.status === 'cancelled',
  };
}

export async function closeConsultRoom(requestUuid: string) {
  if (!requestUuid) {
    return;
  }
  await consultPrisma.consultRoom.updateMany({
    where: { requestUuid, status: 'open' },
    data: { status: 'ended', endedAt: new Date() },
  });
  await promoteQueuedMatches().catch(() => undefined);
}
