import { shareEmergencyLocation } from '@/domains/consult/application/shareEmergencyLocation';
import { readApiSession } from '@/lib/apiSession';
import { consultPrisma } from '@/domains/consult/infrastructure/prisma/client';
import {
  averageVetRatings,
  saveConsultBlock,
  saveConsultRating,
  saveConsultReport,
} from '@/domains/consult/infrastructure/mongo/consultRelations';
import { loadMatchedVeterinarian } from '@/domains/consult/infrastructure/spring/matchedVeterinarian';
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

function roundScore(value: number) {
  return Math.round(value * 10) / 10;
}

export async function readConsultVetScore(requestUuid: string) {
  if (!requestUuid) return null;
  const room = await consultPrisma.consultRoom
    .findUnique({ where: { requestUuid }, select: { vetUuid: true } })
    .catch(() => null);
  let vetUuid = room?.vetUuid ?? '';
  if (!vetUuid) {
    const matched = await loadMatchedVeterinarian(requestUuid).catch(() => null);
    if (matched?.state === 'matched') vetUuid = matched.vetUuid;
  }
  if (!vetUuid) return null;
  const scores = await averageVetRatings([vetUuid]).catch(() => new Map<string, number>());
  const average = scores.get(vetUuid);
  return average == null ? null : roundScore(average);
}

export async function recordConsultRating(input: {
  requestUuid: string;
  score: number;
  note: string;
}) {
  try {
    const session = await readApiSession();
    if (!session?.accountId) {
      return { ok: false as const, message: '로그인 후 다시 시도해 주세요.', vetScore: null };
    }
    if (!input.requestUuid) {
      return { ok: false as const, message: '상담 정보를 확인하지 못했습니다.', vetScore: null };
    }
    const room = await consultPrisma.consultRoom
      .findUnique({ where: { requestUuid: input.requestUuid } })
      .catch(() => null);
    if (room && room.accountId !== session.accountId && room.accountId !== 'guest') {
      return { ok: false as const, message: '상담 정보를 확인하지 못했습니다.', vetScore: null };
    }
    let targetVetUuid = room?.vetUuid ?? '';
    const targetAccountId = room?.vetAccountId ?? '';
    if (!targetVetUuid) {
      const matched = await loadMatchedVeterinarian(input.requestUuid).catch(() => null);
      if (!room && matched?.state !== 'matched') {
        return { ok: false as const, message: '상담 정보를 확인하지 못했습니다.', vetScore: null };
      }
      if (matched?.state === 'matched') targetVetUuid = matched.vetUuid;
    }
    if (room?.accountId === 'guest') {
      await consultPrisma.consultRoom
        .update({ where: { id: room.id }, data: { accountId: session.accountId } })
        .catch(() => undefined);
    }
    const saved = await saveConsultRating({
      requestUuid: input.requestUuid,
      raterAccountId: session.accountId,
      role: 'caregiver',
      targetAccountId,
      targetVetUuid,
      score: input.score,
      note: input.note,
    });
    if (!saved.ok) {
      return { ok: false as const, message: '평점을 저장하지 못했습니다.', vetScore: null };
    }
    const scores = targetVetUuid
      ? await averageVetRatings([targetVetUuid]).catch(() => new Map<string, number>())
      : new Map<string, number>();
    const average = targetVetUuid ? scores.get(targetVetUuid) : input.score;
    return {
      ok: true as const,
      message: '',
      vetScore: average == null ? input.score : roundScore(average),
    };
  } catch {
    return { ok: false as const, message: '평점을 저장하지 못했습니다.', vetScore: null };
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
