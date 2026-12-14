import { consultPet } from '@/domains/consult/domain/catalog';
import { chooseMatchVet } from '@/domains/consult/domain/matchRanking';
import type { ConsultMatchResult, ConsultRequest } from '@/domains/consult/application/port';
import {
  listAvailableVets,
  type ClinicVet,
} from '@/domains/consult/infrastructure/mysql/clinicDirectory';
import {
  startMatchCdcPublisher,
  subscribeMatchUpdates,
} from '@/domains/consult/infrastructure/kafka/matchCdcPublisher';
import {
  averageVetRatings,
  blockedVetUuids,
  readMatchContexts,
  stampMatchContext,
} from '@/domains/consult/infrastructure/mongo/consultRelations';
import { consultPrisma } from '@/domains/consult/infrastructure/prisma/client';

const QUEUE_MESSAGE = '희망하신 조건의 수의사가 없어 대기열에서 차례를 기다리고 있습니다.';
const WAITING_MESSAGE = '수의사 수락을 기다리고 있습니다.';

type MatchRow = {
  status: string;
  requestUuid: string;
  vetName: string | null;
  hospitalName: string | null;
  desiredDepartment: string | null;
};

function resultOf(row: MatchRow): ConsultMatchResult {
  if (row.status === 'queued') {
    return {
      status: 'waiting',
      requestUuid: row.requestUuid,
      message: QUEUE_MESSAGE,
      vetName: '',
      hospitalName: '',
    };
  }
  const status =
    row.status === 'open' ? 'matched' : row.status === 'waiting' ? 'waiting' : 'failed';
  return {
    status,
    requestUuid: row.requestUuid,
    message: status === 'waiting' ? WAITING_MESSAGE : '',
    vetName: row.vetName ?? '',
    hospitalName: row.hospitalName ?? '',
  };
}

async function ensureMatchCdc() {
  await Promise.race([
    startMatchCdcPublisher().catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);
}

function coordinate(value: number | null | undefined) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

async function eligibleVet(input: {
  department: string;
  declined: string[];
  accountId: string;
  userLat: number | null;
  userLng: number | null;
  criteria: string;
}) {
  let vets: ClinicVet[] = [];
  try {
    vets = await listAvailableVets();
  } catch {
    vets = [];
  }
  const [ratings, blocked, busyRows] = await Promise.all([
    averageVetRatings(vets.map((vet) => vet.vetUuid)).catch(() => new Map<string, number>()),
    input.accountId ? blockedVetUuids(input.accountId).catch(() => []) : Promise.resolve([]),
    consultPrisma.consultRoom.findMany({
      where: { status: { in: ['waiting', 'open'] } },
      select: { vetUuid: true },
    }),
  ]);
  return chooseMatchVet({
    vets: vets.map((vet) => ({ ...vet, rating: ratings.get(vet.vetUuid) ?? 0 })),
    department: input.department,
    declinedVetUuids: input.declined,
    blockedVetUuids: blocked,
    busyVetUuids: busyRows.map((row) => row.vetUuid).filter((id): id is string => Boolean(id)),
    userLat: input.userLat,
    userLng: input.userLng,
    criteria: input.criteria,
  });
}

function assignedFields(vet: ClinicVet) {
  return {
    vetUuid: vet.vetUuid,
    vetAccountId: vet.accountUuid,
    vetName: vet.vetName,
    vetSpecialty: vet.specialty,
    hospitalUuid: vet.hospitalUuid,
    hospitalName: vet.hospitalName,
    hospitalAddress: vet.address,
  };
}

async function releaseClaim(id: string) {
  await consultPrisma.consultRoom.update({
    where: { id },
    data: {
      status: 'queued',
      vetUuid: null,
      vetAccountId: null,
      vetName: null,
      vetSpecialty: null,
      hospitalUuid: null,
      hospitalName: null,
      hospitalAddress: null,
    },
  });
}

export async function promoteQueuedMatches() {
  const queued = await consultPrisma.consultRoom.findMany({
    where: { status: 'queued' },
    orderBy: { openedAt: 'asc' },
    take: 30,
  });
  const contexts = await readMatchContexts(queued.map((room) => room.requestUuid)).catch(
    () => new Map<string, { userLat: number | null; userLng: number | null; criteria: string }>(),
  );
  for (const room of queued) {
    const context = contexts.get(room.requestUuid);
    const vet = await eligibleVet({
      department: room.desiredDepartment ?? '',
      declined: room.declinedVetUuids ?? [],
      accountId: room.accountId === 'guest' ? '' : room.accountId,
      userLat: context?.userLat ?? null,
      userLng: context?.userLng ?? null,
      criteria: context?.criteria ?? '',
    });
    if (!vet) continue;
    const claimed = await consultPrisma.consultRoom.updateMany({
      where: { id: room.id, status: 'queued' },
      data: { status: 'waiting', ...assignedFields(vet) },
    });
    if (claimed.count !== 1) continue;
    const extra = await consultPrisma.consultRoom.count({
      where: { status: { in: ['waiting', 'open'] }, vetUuid: vet.vetUuid, NOT: { id: room.id } },
    });
    if (extra > 0) await releaseClaim(room.id);
  }
}

export async function openMatchRequest(input: ConsultRequest, accountId: string) {
  await ensureMatchCdc();
  await promoteQueuedMatches();
  if (input.requestUuid) {
    const existing = await consultPrisma.consultRoom.findUnique({
      where: { requestUuid: input.requestUuid },
    });
    if (
      existing &&
      (existing.status === 'waiting' || existing.status === 'queued' || existing.status === 'open')
    ) {
      return resultOf(existing);
    }
  }

  if (accountId) {
    const pending = await consultPrisma.consultRoom.findFirst({
      where: { accountId, status: { in: ['waiting', 'queued'] } },
      orderBy: { openedAt: 'asc' },
    });
    if (pending) return resultOf(pending);
  }

  const department = input.department.trim();
  const userLat = coordinate(input.userLat);
  const userLng = coordinate(input.userLng);
  const vet = department
    ? await eligibleVet({
        department,
        declined: [],
        accountId,
        userLat,
        userLng,
        criteria: input.criteria,
      })
    : undefined;
  const created = await consultPrisma.consultRoom.create({
    data: {
      requestUuid: crypto.randomUUID(),
      accountId: accountId || 'guest',
      petId: input.petId,
      method: input.method || 'chat',
      status: vet ? 'waiting' : 'queued',
      petName: input.petName?.trim() || consultPet(input.petId).name,
      symptoms: input.symptoms,
      desiredDepartment: department,
      declinedVetUuids: [],
      ...(vet ? assignedFields(vet) : {}),
    },
  });
  await stampMatchContext(created.requestUuid, {
    userLat,
    userLng,
    criteria: input.criteria,
  }).catch(() => undefined);
  return resultOf(created);
}

export async function readMatchRequest(requestUuid: string) {
  if (!requestUuid) return null;
  const row = await consultPrisma.consultRoom.findUnique({ where: { requestUuid } });
  if (!row || (row.status !== 'waiting' && row.status !== 'queued' && row.status !== 'open'))
    return null;
  return resultOf(row);
}

async function settledMatch(
  requestUuid: string,
  onUpdate: (result: ConsultMatchResult | null) => void,
) {
  const row = await consultPrisma.consultRoom.findUnique({ where: { requestUuid } });
  if (!row || (row.status !== 'waiting' && row.status !== 'queued' && row.status !== 'open')) {
    onUpdate({
      status: 'failed',
      requestUuid,
      message: '매칭이 종료되었습니다.',
      vetName: '',
      hospitalName: '',
    });
    return true;
  }
  onUpdate(resultOf(row));
  return row.status === 'open';
}

function abortableDelay(signal: AbortSignal, ms: number) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

export async function watchMatchRequest(
  requestUuid: string,
  signal: AbortSignal,
  onUpdate: (result: ConsultMatchResult | null) => void,
) {
  if (!requestUuid || signal.aborted) return;
  let previous = '';
  const publish = async () => {
    await promoteQueuedMatches().catch(() => undefined);
    const done = await settledMatch(requestUuid, (result) => {
      const next = `${result?.status ?? ''}:${result?.message ?? ''}`;
      if (next === previous) return;
      previous = next;
      onUpdate(result);
    });
    return done;
  };
  if (await publish()) return;
  let pending = Promise.resolve();
  const stopListening = subscribeMatchUpdates((changed) => {
    if (changed !== requestUuid) return;
    pending = pending.then(() => publish()).then(() => undefined);
  });
  try {
    while (!signal.aborted) {
      await abortableDelay(signal, 3000);
      if (signal.aborted) return;
      if (await publish()) return;
    }
  } finally {
    stopListening();
  }
}

export async function cancelMatchRequest(requestUuid: string) {
  if (!requestUuid) return;
  await ensureMatchCdc();
  const row = await consultPrisma.consultRoom.findUnique({
    where: { requestUuid },
    select: { accountId: true },
  });
  await consultPrisma.consultRoom.updateMany({
    where: { requestUuid, status: { in: ['waiting', 'queued', 'open'] } },
    data: { status: 'cancelled', endedAt: new Date() },
  });
  if (!row?.accountId) return;
  await consultPrisma.consultRoom.updateMany({
    where: { accountId: row.accountId, status: { in: ['waiting', 'queued'] } },
    data: { status: 'cancelled', endedAt: new Date() },
  });
  await promoteQueuedMatches();
}
