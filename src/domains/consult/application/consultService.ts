import { shareEmergencyLocation } from '@/domains/consult/application/shareEmergencyLocation';
import { readApiSession } from '@/lib/apiSession';
import { consultPrisma } from '@/domains/consult/infrastructure/prisma/client';
import {
  saveConsultBlock,
  saveConsultRating,
  saveConsultReport,
} from '@/domains/consult/infrastructure/mongo/consultRelations';
import {
  consultDrafts,
  consultEmergency,
  consultMatching,
  consultPlaces,
  consultRecords,
} from '@/domains/consult/composition';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import type {
  ConsultRequest,
  ConsultReservation,
  ConsultReview,
  EmergencyLocationShare,
} from '@/domains/consult/application/port';

export function searchConsultPlaces(query: string) {
  return consultPlaces.search(query);
}

export function readConsultDraft() {
  return consultDrafts.read();
}

export function writeConsultDraft(draft: ConsultDraft) {
  return consultDrafts.write(draft);
}

export async function requestConsultMatch(input: ConsultRequest) {
  return consultMatching.requestMatch(input);
}

export function readConsultMatch(requestUuid: string) {
  return consultMatching.readMatch(requestUuid);
}

export async function cancelConsultMatch(requestUuid: string) {
  await consultMatching.cancelMatch(requestUuid);
}

export function prepareConsultReview(input: ConsultReview) {
  return consultRecords.saveReview(input);
}

export function prepareVisitReservation(input: ConsultReservation) {
  return consultRecords.saveReservation(input);
}

export function shareConsultEmergency(input: EmergencyLocationShare) {
  return shareEmergencyLocation(consultEmergency, input);
}

async function ownedConsult(requestUuid: string) {
  const session = await readApiSession();
  if (!session?.accountId || !requestUuid) {
    return { ok: false as const, message: '로그인 후 다시 시도해 주세요.' };
  }
  const room = await consultPrisma.consultRoom.findUnique({ where: { requestUuid } });
  if (!room || room.accountId !== session.accountId) {
    return { ok: false as const, message: '상담 정보를 확인하지 못했습니다.' };
  }
  if (room.status !== 'ended' && room.status !== 'open') {
    return { ok: false as const, message: '진행 중이거나 완료된 상담에서만 남길 수 있습니다.' };
  }
  return { ok: true as const, room, accountId: session.accountId };
}

export async function recordConsultRating(input: {
  requestUuid: string;
  score: number;
  note: string;
}) {
  try {
    const owned = await ownedConsult(input.requestUuid);
    if (!owned.ok) return owned;
    const saved = await saveConsultRating({
      requestUuid: owned.room.requestUuid,
      raterAccountId: owned.accountId,
      role: 'caregiver',
      targetAccountId: owned.room.vetAccountId ?? '',
      targetVetUuid: owned.room.vetUuid ?? '',
      score: input.score,
      note: input.note,
    });
    return saved.ok
      ? { ok: true as const, message: '' }
      : { ok: false as const, message: '평점을 저장하지 못했습니다.' };
  } catch {
    return { ok: false as const, message: '평점을 저장하지 못했습니다.' };
  }
}

export async function recordConsultReport(input: { requestUuid: string; reason: string }) {
  try {
    const owned = await ownedConsult(input.requestUuid);
    if (!owned.ok) return owned;
    const saved = await saveConsultReport({
      requestUuid: owned.room.requestUuid,
      reporterAccountId: owned.accountId,
      targetAccountId: owned.room.vetAccountId || owned.room.vetUuid || '',
      reason: input.reason,
    });
    return saved.ok
      ? { ok: true as const, message: '' }
      : { ok: false as const, message: '신고를 저장하지 못했습니다.' };
  } catch {
    return { ok: false as const, message: '신고를 저장하지 못했습니다.' };
  }
}

export async function recordConsultBlock(requestUuid: string) {
  try {
    const owned = await ownedConsult(requestUuid);
    if (!owned.ok) return owned;
    const saved = await saveConsultBlock({
      ownerAccountId: owned.accountId,
      ownerVetUuid: '',
      otherAccountId: owned.room.vetAccountId || owned.room.vetUuid || '',
      otherVetUuid: owned.room.vetUuid ?? '',
    });
    return saved.ok
      ? { ok: true as const, message: '' }
      : { ok: false as const, message: '다시 만나지 않기를 저장하지 못했습니다.' };
  } catch {
    return { ok: false as const, message: '다시 만나지 않기를 저장하지 못했습니다.' };
  }
}
