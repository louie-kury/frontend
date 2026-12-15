import type { ConsultChatView } from '@/domains/consult/domain/chat';
import { consultPet } from '@/domains/consult/domain/catalog';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { chooseMatchVet } from '@/domains/consult/domain/matchRanking';
import { listAvailableVets } from '@/domains/consult/infrastructure/mysql/clinicDirectory';
import {
  createConsultRoom,
  findConsultRoomById,
  findConsultRoomByRequest,
  insertConsultMessage,
  listConsultMessages,
  updateConsultRoom,
} from '@/domains/consult/infrastructure/mongo/consultRooms';
import { promoteQueuedMatches } from '@/domains/consult/infrastructure/prisma/matchStore';
import { loadMatchedVeterinarian } from '@/domains/consult/infrastructure/spring/matchedVeterinarian';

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
    from: message.sender === 'vet' ? 'vet' : message.sender === 'system' ? 'system' : 'me',
    text: message.body,
    time: clock.format(message.createdAt),
    mediaKind,
    mediaName: message.mediaName || undefined,
  };
}

type VetAssignment = {
  source: 'remote' | 'local';
  vetUuid?: string;
  vetName?: string;
  vetSpecialty?: string;
  hospitalUuid?: string;
  hospitalName?: string;
  hospitalAddress?: string;
};

function keptAssignment(match: {
  vetUuid: string | null;
  vetName: string | null;
  vetSpecialty: string | null;
  hospitalUuid: string | null;
  hospitalName: string | null;
  hospitalAddress: string | null;
}): VetAssignment | null {
  if (!match.vetUuid && !match.vetName) return null;
  return {
    source: 'local',
    vetUuid: match.vetUuid ?? undefined,
    vetName: match.vetName ?? undefined,
    vetSpecialty: match.vetSpecialty ?? undefined,
    hospitalUuid: match.hospitalUuid ?? undefined,
    hospitalName: match.hospitalName ?? undefined,
    hospitalAddress: match.hospitalAddress ?? undefined,
  };
}

function vetFields(
  existing: {
    vetUuid: string | null;
    vetName: string | null;
    vetSpecialty: string | null;
    hospitalUuid: string | null;
    hospitalName: string | null;
    hospitalAddress: string | null;
  },
  assigned: VetAssignment,
) {
  if (assigned.source !== 'remote' && (existing.vetUuid || existing.vetName)) {
    return {
      ...(!existing.vetName && assigned.vetName ? { vetName: assigned.vetName } : {}),
      ...(!existing.vetSpecialty && assigned.vetSpecialty
        ? { vetSpecialty: assigned.vetSpecialty }
        : {}),
      ...(!existing.hospitalName && assigned.hospitalName
        ? { hospitalName: assigned.hospitalName }
        : {}),
      ...(!existing.hospitalAddress && assigned.hospitalAddress
        ? { hospitalAddress: assigned.hospitalAddress }
        : {}),
    };
  }
  const sameVet = Boolean(assigned.vetUuid) && assigned.vetUuid === existing.vetUuid;
  const next: Record<string, string | null> = {
    ...(assigned.vetUuid ? { vetUuid: assigned.vetUuid } : {}),
    ...(assigned.vetName ? { vetName: assigned.vetName } : {}),
    ...(assigned.hospitalUuid ? { hospitalUuid: assigned.hospitalUuid } : {}),
    ...(assigned.hospitalName ? { hospitalName: assigned.hospitalName } : {}),
    ...(assigned.vetSpecialty ? { vetSpecialty: assigned.vetSpecialty } : {}),
    ...(assigned.hospitalAddress ? { hospitalAddress: assigned.hospitalAddress } : {}),
    ...(assigned.source === 'remote' && !sameVet
      ? {
          vetSpecialty: assigned.vetSpecialty ?? null,
          hospitalAddress: assigned.hospitalAddress ?? null,
        }
      : {}),
  };
  return Object.fromEntries(
    Object.entries(next).filter(([key, value]) => value !== existing[key as keyof typeof existing]),
  );
}

async function findRoom(requestUuid: string) {
  if (!requestUuid) return null;
  return findConsultRoomByRequest(requestUuid);
}

async function assignedVet(draft: ConsultDraft): Promise<VetAssignment | null> {
  if (draft.requestUuid) {
    const remote = await Promise.race([
      loadMatchedVeterinarian(draft.requestUuid).catch(() => null),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500)),
    ]);
    if (remote?.state === 'pending') return null;
    if (remote?.state === 'matched') {
      return {
        source: 'remote',
        vetUuid: remote.vetUuid || undefined,
        vetName: remote.vetName || undefined,
        vetSpecialty: remote.specialty || undefined,
        hospitalUuid: remote.hospitalUuid || undefined,
        hospitalName: remote.hospitalName || undefined,
        hospitalAddress: remote.address || undefined,
      };
    }
    const match = await findConsultRoomByRequest(draft.requestUuid);
    if (
      match?.status === 'waiting' ||
      match?.status === 'queued' ||
      match?.status === 'cancelled'
    ) {
      return null;
    }
    const kept = match ? keptAssignment(match) : null;
    if (kept) return kept;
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
      return { source: 'local' };
    }
    return {
      source: 'local',
      vetUuid: match.vetUuid,
      vetName: match.vetName,
      vetSpecialty: match.specialty,
      hospitalUuid: match.hospitalUuid,
      hospitalName: match.hospitalName,
      hospitalAddress: match.address,
    };
  } catch {
    return { source: 'local' };
  }
}

export async function ensureConsultRoom(draft: ConsultDraft, accountId: string) {
  const petName = draft.petName || consultPet(draft.petId).name;
  const existing = await findRoom(draft.requestUuid);
  if (existing?.status === 'cancelled') {
    throw new Error('취소된 상담에는 들어갈 수 없습니다.');
  }
  if (
    existing &&
    (existing.status === 'open' || existing.status === 'ended') &&
    (existing.vetName || existing.vetUuid)
  ) {
    return existing;
  }
  const assigned = await assignedVet(draft);
  if (!assigned) {
    if (existing?.status === 'open' && (existing.vetName || existing.vetUuid)) return existing;
    throw new Error('수의사 매칭을 기다리고 있습니다.');
  }
  const { source: assignedSource, ...vet } = assigned;
  const profile = { petName, symptoms: draft.symptoms, ...vet };
  if (existing) {
    if (
      existing.status === 'ended' ||
      (existing.status !== 'open' && assignedSource !== 'remote')
    ) {
      return existing;
    }
    const placeholderPet = !existing.petName || existing.petName === '반려동물';
    const data = {
      ...(assignedSource === 'remote' && existing.status !== 'open' ? { status: 'open' } : {}),
      ...(draft.method && existing.method !== draft.method ? { method: draft.method } : {}),
      ...(placeholderPet && petName && petName !== '반려동물' ? { petName } : {}),
      ...(!existing.symptoms && draft.symptoms ? { symptoms: draft.symptoms } : {}),
      ...vetFields(existing, assigned),
    };
    if (Object.keys(data).length === 0) {
      return existing;
    }
    try {
      await updateConsultRoom({ id: existing.id, status: existing.status }, data);
      return (await findConsultRoomById(existing.id)) ?? existing;
    } catch {
      return existing;
    }
  }
  try {
    return await createConsultRoom({
      requestUuid: draft.requestUuid,
      accountId: accountId || 'guest',
      petId: draft.petId,
      method: draft.method || 'chat',
      status: 'open',
      ...profile,
    });
  } catch {
    const raced = await findConsultRoomByRequest(draft.requestUuid);
    if (!raced || raced.status === 'cancelled') {
      throw new Error(
        raced ? '취소된 상담에는 들어갈 수 없습니다.' : '상담 방을 만들지 못했습니다.',
      );
    }
    return raced;
  }
}

export async function readRoomVet(requestUuid: string) {
  if (!requestUuid) return null;
  const remote = await loadMatchedVeterinarian(requestUuid).catch(() => null);
  if (remote?.state === 'matched' && (remote.vetName || remote.hospitalName)) {
    return {
      name: remote.vetName,
      field: remote.specialty,
      clinic: remote.hospitalName,
      address: remote.address,
      phone: remote.phone,
    };
  }
  const room = await findConsultRoomByRequest(requestUuid);
  if (!room?.vetName && !room?.hospitalName) return null;
  return {
    name: room?.vetName ?? '',
    field: room?.vetSpecialty ?? '',
    clinic: room?.hospitalName ?? '',
    address: room?.hospitalAddress ?? '',
  };
}

export async function listRoomMessages(roomId: string) {
  const messages = await listConsultMessages(roomId);
  return messages.map(viewMessage);
}

export async function addRoomMessage(
  roomId: string,
  input: { text: string; mediaKind?: 'image' | 'video'; mediaName?: string },
) {
  const room = await findConsultRoomById(roomId);
  if (!room) {
    return { ok: false as const, message: '상담 방을 찾지 못했습니다.' };
  }
  if (room.status !== 'open') {
    return { ok: false as const, message: '종료된 상담에는 메시지를 보낼 수 없습니다.' };
  }
  await insertConsultMessage(roomId, {
    sender: 'caregiver',
    body: input.text,
    mediaKind: input.mediaKind,
    mediaName: input.mediaName,
  });
  return { ok: true as const, messages: await listRoomMessages(roomId) };
}

export async function isConsultClosed(requestUuid: string) {
  if (!requestUuid) {
    return false;
  }
  const room = await findConsultRoomByRequest(requestUuid);
  return room?.status === 'ended' || room?.status === 'cancelled';
}

export async function readConsultFeed(roomId: string) {
  const room = await findConsultRoomById(roomId);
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
  try {
    const ended = await updateConsultRoom(
      { requestUuid, status: 'open' },
      { status: 'ended', endedAt: new Date() },
    );
    if (ended > 0) {
      const room = await findConsultRoomByRequest(requestUuid);
      if (room) {
        await insertConsultMessage(room.id, {
          sender: 'system',
          body: '상대방이 상담을 종료했습니다.',
        });
      }
    }
  } catch {
    // 저장소 오류가 있어도 상담 종료 화면으로 진행한다.
  }
  await promoteQueuedMatches().catch(() => undefined);
}
