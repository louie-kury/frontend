import type { PetId } from '@/components/home/home-data';
import type { ConsultMethod } from '@/domains/consult/domain/catalog';

export type ConsultOverlay = '' | 'end' | 'extend' | 'review' | 'reserve' | 'reserved';

export type ConsultUrgency = 'normal' | 'emergency';

export type ConsultPanel = '' | 'chat' | 'memo';

export type ConsultChatLine = {
  from: 'me' | 'vet';
  text: string;
  time: string;
};

export type ConsultDraft = {
  petId: PetId;
  urgency: ConsultUrgency;
  department: string;
  criteria: string;
  symptoms: string;
  method: ConsultMethod | '';
  addressId: string;
  addressLabel: string;
  addressLine: string;
  addressQuery: string;
  recentIds: string;
  requestUuid: string;
  panel: ConsultPanel;
  memo: string;
  extraMessages: string;
  rating: number;
  review: string;
  overlay: ConsultOverlay;
  fieldError: string;
  seq: number;
};

export type ConsultLocationStatus =
  '' | 'found' | 'unsupported' | 'denied' | 'unavailable' | 'timeout';

export type ConsultShareStatus = '' | 'sent' | 'blocked';

export type ConsultPrepState = ConsultDraft & {
  locationStatus: ConsultLocationStatus;
  distanceLabel: string;
  userLat: number | null;
  userLng: number | null;
  shareStatus: ConsultShareStatus;
};

export function consultPrepView(draft: ConsultDraft): ConsultPrepState {
  return {
    ...draft,
    locationStatus: '',
    distanceLabel: '',
    userLat: null,
    userLng: null,
    shareStatus: '',
  };
}

export const initialConsultDraft: ConsultDraft = {
  petId: 'choco',
  urgency: 'normal',
  department: '',
  criteria: '',
  symptoms: '',
  method: '',
  addressId: 'home',
  addressLabel: '우리집',
  addressLine: '부산 동구 초량중로 29',
  addressQuery: '',
  recentIds: 'home,campus,station',
  requestUuid: '',
  panel: '',
  memo: '',
  extraMessages: '[]',
  rating: 0,
  review: '',
  overlay: '',
  fieldError: '',
  seq: 0,
};

export function readConsultText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

export function parseConsultMessages(value: string): ConsultChatLine[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.flatMap((line) => {
      if (!line || typeof line !== 'object') {
        return [];
      }
      const record = line as Partial<ConsultChatLine>;
      if ((record.from !== 'me' && record.from !== 'vet') || typeof record.text !== 'string') {
        return [];
      }
      return [{ from: record.from, text: record.text, time: record.time ?? '' }];
    });
  } catch {
    return [];
  }
}
