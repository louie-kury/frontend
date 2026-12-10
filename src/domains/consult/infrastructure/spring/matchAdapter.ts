import type {
  ConsultMatchPort,
  ConsultMatchResult,
  ConsultRequest,
} from '@/domains/consult/application/port';
import {
  cancelMatchRequest,
  openMatchRequest,
  readMatchRequest,
} from '@/domains/consult/infrastructure/prisma/matchStore';
import { matchApiUrl } from '@/config/apiuri';
import { readApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function channelOf(method: string) {
  if (method === 'video') return 'VIDEO';
  if (method === 'chat') return 'CHAT';
  return '';
}

function coordinate(value: number | null | undefined) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  const rounded = Math.round(value * 1e6) / 1e6;
  if (Math.abs(rounded) > 180) return null;
  return rounded;
}

async function recordConsultation(input: ConsultRequest, requestUuid: string, token: string) {
  const channel = channelOf(input.method);
  const latitude = coordinate(input.userLat);
  const longitude = coordinate(input.userLng);
  if (
    !channel ||
    latitude == null ||
    longitude == null ||
    Math.abs(latitude) > 90 ||
    !UUID.test(input.petId) ||
    !UUID.test(requestUuid)
  ) {
    return;
  }
  const subjects = await springFetch.get<Array<{ medicalSubjectId?: string; name?: string }>>(
    matchApiUrl.matching.medicalSubjects,
    { headers: { Authorization: `Bearer ${token}` }, timeout: 8000 },
  );
  const subject = (subjects.data ?? []).find((row) => row.name?.trim() === input.department.trim());
  const medicalSubjectId = subject?.medicalSubjectId ?? '';
  if (!subjects.success || !UUID.test(medicalSubjectId)) return;
  await springFetch.post(
    matchApiUrl.matching.consultations,
    {
      petId: input.petId,
      medicalSubjectId,
      isEmergency: input.urgency === 'emergency',
      channel,
      symptom: input.symptoms.trim().slice(0, 200),
      location: { latitude, longitude },
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Idempotency-Key': requestUuid,
      },
      timeout: 8000,
    },
  );
}

async function requestMatch(input: ConsultRequest): Promise<ConsultMatchResult> {
  try {
    const session = await readApiSession();
    const created = await openMatchRequest(input, session?.accountId ?? '');
    if (created.requestUuid && session?.token) {
      await recordConsultation(input, created.requestUuid, session.token).catch(() => undefined);
    }
    return created;
  } catch {
    return {
      status: 'failed' as const,
      requestUuid: '',
      message: '매칭 요청을 저장하지 못했습니다.',
    };
  }
}

async function readMatch(requestUuid: string) {
  try {
    return await readMatchRequest(requestUuid);
  } catch {
    return null;
  }
}

export const springConsultMatchAdapter: ConsultMatchPort = {
  requestMatch,
  readMatch,
  cancelMatch: cancelMatchRequest,
};
