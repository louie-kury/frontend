import type {
  ConsultMatchPort,
  ConsultMatchResult,
  ConsultRequest,
} from '@/domains/consult/application/port';
import { nearestEmergencyCenter } from '@/domains/consult/domain/emergencyCenter';
import {
  cancelMatchRequest,
  openMatchRequest,
  readMatchRequest,
} from '@/domains/consult/infrastructure/prisma/matchStore';
import { matchApiUrl } from '@/config/apiuri';
import { readApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WAITING_MESSAGE = '수의사 수락을 기다리고 있습니다.';

type RemoteAttempt =
  | { kind: 'ok'; result: ConsultMatchResult }
  | { kind: 'rejected'; message: string }
  | { kind: 'unavailable' };

type RemoteConsultation = {
  requestId?: string;
  status?: string;
};

function channelOf(method: string) {
  if (method === 'video' || method === 'voice') return 'VIDEO';
  if (method === 'chat') return 'CHAT';
  return '';
}

function coordinate(value: number | null | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const rounded = Math.round(value * 1e6) / 1e6;
  if (Math.abs(rounded) > 180) return null;
  return rounded;
}

function locationOf(input: ConsultRequest) {
  const latitude = coordinate(input.userLat);
  const longitude = coordinate(input.userLng);
  if (
    latitude != null &&
    longitude != null &&
    Math.abs(latitude) <= 90 &&
    !(latitude === 0 && longitude === 0)
  ) {
    return { latitude, longitude };
  }
  const center = nearestEmergencyCenter(input.addressLine);
  return { latitude: center.lat, longitude: center.lng };
}

function failed(message: string): ConsultMatchResult {
  return { status: 'failed', requestUuid: '', message, vetName: '', hospitalName: '' };
}

function resultFromStatus(requestUuid: string, status: string): ConsultMatchResult {
  if (status === 'MATCHED') {
    return { status: 'matched', requestUuid, message: '', vetName: '', hospitalName: '' };
  }
  if (status === 'CANCELLED') {
    return {
      status: 'failed',
      requestUuid,
      message: '매칭이 취소되었습니다.',
      vetName: '',
      hospitalName: '',
    };
  }
  if (status === 'EXPIRED' || status === 'NO_VET') {
    return {
      status: 'failed',
      requestUuid,
      message: '지금 연결할 수 있는 수의사가 없습니다.',
      vetName: '',
      hospitalName: '',
    };
  }
  return {
    status: 'waiting',
    requestUuid,
    message: WAITING_MESSAGE,
    vetName: '',
    hospitalName: '',
  };
}

async function createRemoteConsultation(
  input: ConsultRequest,
  token: string,
): Promise<RemoteAttempt> {
  const channel = channelOf(input.method);
  if (!channel) return { kind: 'rejected', message: '상담 방식을 확인해 주세요.' };
  if (!UUID.test(input.petId)) {
    return { kind: 'rejected', message: '반려동물 정보를 확인하지 못했습니다.' };
  }
  const headers = { Authorization: `Bearer ${token}` };
  const subjects = await springFetch.get<Array<{ medicalSubjectId?: string; name?: string }>>(
    matchApiUrl.matching.medicalSubjects,
    { headers, timeout: 2500 },
  );
  if (!subjects.success) {
    if (subjects.code === 0) return { kind: 'unavailable' };
    return { kind: 'rejected', message: subjects.message || '진료과목을 불러오지 못했습니다.' };
  }
  const selectedName = input.department.trim();
  const subject = (subjects.data ?? []).find((row) =>
    selectedName ? row.name?.trim() === selectedName : row.name?.trim() === '전체',
  );
  const medicalSubjectId = subject?.medicalSubjectId ?? '';
  if (!UUID.test(medicalSubjectId)) {
    return {
      kind: 'rejected',
      message: selectedName
        ? '선택한 진료과목을 찾지 못했습니다.'
        : '전체 진료과목을 찾지 못했습니다.',
    };
  }
  const preference = input.criteria.includes('평점') ? 'RATING' : undefined;
  const created = await springFetch.post<RemoteConsultation>(
    matchApiUrl.matching.consultations,
    {
      petId: input.petId,
      medicalSubjectId,
      isEmergency: input.urgency === 'emergency',
      channel,
      ...(preference ? { preference } : {}),
      symptom: input.symptoms.trim().slice(0, 200),
      location: locationOf(input),
    },
    {
      headers: { ...headers, 'Idempotency-Key': crypto.randomUUID() },
      timeout: 4000,
    },
  );
  const requestId = created.data?.requestId ?? '';
  if (!created.success || !UUID.test(requestId)) {
    if (created.code === 0) return { kind: 'unavailable' };
    return { kind: 'rejected', message: created.message || '매칭 요청을 저장하지 못했습니다.' };
  }
  return { kind: 'ok', result: resultFromStatus(requestId, created.data?.status ?? 'MATCHING') };
}

async function readRemoteMatch(requestUuid: string, token: string) {
  const response = await springFetch.get<RemoteConsultation>(
    matchApiUrl.matching.consultationStatus(requestUuid),
    { headers: { Authorization: `Bearer ${token}` }, timeout: 2000 },
  );
  if (response.success && response.data?.status) {
    return resultFromStatus(response.data.requestId || requestUuid, response.data.status);
  }
  if (response.code === 0) return resultFromStatus(requestUuid, 'MATCHING');
  return null;
}

async function requestMatch(input: ConsultRequest): Promise<ConsultMatchResult> {
  try {
    const session = await readApiSession();
    if (session?.token) {
      const remote = await createRemoteConsultation(input, session.token);
      if (remote.kind === 'ok') return remote.result;
      if (remote.kind === 'rejected') return failed(remote.message);
    }
    return await openMatchRequest(input, session?.accountId ?? '');
  } catch {
    return failed('매칭 요청을 저장하지 못했습니다.');
  }
}

async function readMatch(requestUuid: string) {
  if (!requestUuid) return null;
  try {
    const session = await readApiSession();
    const remote =
      session?.token && UUID.test(requestUuid)
        ? readRemoteMatch(requestUuid, session.token)
        : Promise.resolve(null);
    const local = readMatchRequest(requestUuid).catch(() => null);
    const [remoteResult, localResult] = await Promise.all([remote, local]);
    if (remoteResult?.status === 'matched' || remoteResult?.status === 'failed')
      return remoteResult;
    if (localResult && localResult.status !== 'waiting') return localResult;
    return remoteResult ?? localResult;
  } catch {
    return null;
  }
}

async function cancelMatch(requestUuid: string) {
  const session = await readApiSession();
  if (session?.token && UUID.test(requestUuid)) {
    await springFetch
      .post(matchApiUrl.matching.consultationCancel(requestUuid), undefined, {
        headers: { Authorization: `Bearer ${session.token}` },
        timeout: 8000,
      })
      .catch(() => undefined);
  }
  await cancelMatchRequest(requestUuid).catch(() => undefined);
}

export async function releaseMatchAssignment(requestUuid: string) {
  const session = await readApiSession();
  if (!session?.token || !UUID.test(requestUuid)) return;
  await springFetch
    .post(matchApiUrl.matching.consultationRelease(requestUuid), undefined, {
      headers: { Authorization: `Bearer ${session.token}` },
      timeout: 8000,
    })
    .catch(() => undefined);
}

export const springConsultMatchAdapter: ConsultMatchPort = {
  requestMatch,
  readMatch,
  cancelMatch,
};
