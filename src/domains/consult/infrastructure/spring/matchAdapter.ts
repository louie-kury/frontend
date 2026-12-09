import { matchApiUrl } from '@/config/apiuri';
import type { ConsultMatchPort, ConsultRequest } from '@/domains/consult/application/port';
import { springFetch } from '@/lib/fetchClients';

type CreatedMatch = {
  requestUuid?: string;
  uuid?: string;
};

type OpenedWave = {
  status?: string;
  offerUuids?: string[];
};

function matchChannel(method: string) {
  if (method === 'chat') {
    return 'CHAT';
  }
  if (method === 'video') {
    return 'VIDEO';
  }
  return 'VOICE';
}

async function requestMatch(input: ConsultRequest) {
  const created = await springFetch.post<CreatedMatch>(matchApiUrl.matching.requests, {
    petId: input.petId,
    department: input.department,
    criteria: input.criteria,
    symptoms: input.symptoms,
    channel: matchChannel(input.method),
    addressLine: input.addressLine,
  });
  const requestUuid = created.data?.requestUuid || created.data?.uuid || '';
  if (!created.success || !requestUuid) {
    return {
      status: 'failed' as const,
      requestUuid: '',
      message: created.message || '매칭 요청에 실패했습니다.',
    };
  }

  const wave = await springFetch.post<OpenedWave>(matchApiUrl.matching.waves(requestUuid), {
    waveNo: 1,
  });
  const offers = wave.data?.offerUuids ?? [];
  if (wave.success && wave.data?.status === 'OPENED' && offers.length > 0) {
    return { status: 'matched' as const, requestUuid, message: '' };
  }
  return {
    status: 'failed' as const,
    requestUuid,
    message: wave.message || '매칭에 실패했습니다.',
  };
}

export const springConsultMatchAdapter: ConsultMatchPort = {
  requestMatch,
};
