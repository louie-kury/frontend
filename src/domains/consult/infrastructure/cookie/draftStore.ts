import type { ConsultDraftPort } from '@/domains/consult/application/port';
import { cookies } from 'next/headers';
import {
  initialConsultDraft,
  type ConsultDraft,
  type ConsultOverlay,
} from '@/domains/consult/domain/model';
import type { ConsultMethod } from '@/domains/consult/domain/catalog';

const COOKIE = 'consult-draft';

function readPet(value: unknown) {
  if (typeof value !== 'string') return '';
  const id = value.trim();
  if (!id || id.length > 64) return '';
  return id;
}

function readMethod(value: unknown): ConsultMethod | '' {
  if (value === 'voice' || value === 'chat' || value === 'video') {
    return value;
  }
  return '';
}

function readOverlay(value: unknown): ConsultOverlay {
  if (
    value === 'end' ||
    value === 'extend' ||
    value === 'review' ||
    value === 'reserve' ||
    value === 'reserved' ||
    value === 'report' ||
    value === 'blocked' ||
    value === 'reported'
  ) {
    return value;
  }
  return '';
}

function readScore(value: unknown) {
  const number = readCoordinate(value);
  if (number == null || number < 1 || number > 5) return null;
  return Math.round(number * 10) / 10;
}

function readCoordinate(value: unknown) {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function readDraft(value: unknown): ConsultDraft {
  if (!value || typeof value !== 'object') {
    return initialConsultDraft;
  }
  const record = value as Partial<ConsultDraft>;
  const rating = Number(record.rating);
  const userLat = readCoordinate(record.userLat);
  const userLng = readCoordinate(record.userLng);
  return {
    ...initialConsultDraft,
    petId: readPet(record.petId),
    petName: typeof record.petName === 'string' ? record.petName.slice(0, 50) : '',
    urgency: record.urgency === 'emergency' ? 'emergency' : 'normal',
    department: typeof record.department === 'string' ? record.department : '',
    criteria: typeof record.criteria === 'string' ? record.criteria : '',
    symptoms: typeof record.symptoms === 'string' ? record.symptoms : '',
    method: readMethod(record.method),
    addressId:
      typeof record.addressId === 'string' && record.addressId
        ? record.addressId
        : initialConsultDraft.addressId,
    addressLabel:
      typeof record.addressLabel === 'string' && record.addressLabel
        ? record.addressLabel
        : initialConsultDraft.addressLabel,
    addressLine:
      typeof record.addressLine === 'string' && record.addressLine
        ? record.addressLine
        : initialConsultDraft.addressLine,
    addressQuery: typeof record.addressQuery === 'string' ? record.addressQuery : '',
    recentIds:
      typeof record.recentIds === 'string' && record.recentIds
        ? record.recentIds
        : initialConsultDraft.recentIds,
    requestUuid: typeof record.requestUuid === 'string' ? record.requestUuid : '',
    panel: record.panel === 'chat' || record.panel === 'memo' ? record.panel : '',
    memo: typeof record.memo === 'string' ? record.memo : '',
    extraMessages: typeof record.extraMessages === 'string' ? record.extraMessages : '[]',
    rating: Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0,
    review: typeof record.review === 'string' ? record.review.slice(0, 200) : '',
    reviewSaved: record.reviewSaved === true,
    vetScore: readScore(record.vetScore),
    userLat: Number.isFinite(userLat) ? userLat : null,
    userLng: Number.isFinite(userLng) ? userLng : null,
    overlay: readOverlay(record.overlay),
    fieldError: typeof record.fieldError === 'string' ? record.fieldError : '',
    seq: typeof record.seq === 'number' ? record.seq : 0,
  };
}

export async function readConsultDraft() {
  const jar = await cookies();
  const raw = jar.get(COOKIE)?.value;
  if (!raw) {
    return initialConsultDraft;
  }
  try {
    return readDraft(JSON.parse(raw));
  } catch {
    return initialConsultDraft;
  }
}

export async function writeConsultDraft(draft: ConsultDraft) {
  const jar = await cookies();
  jar.set(COOKIE, JSON.stringify(draft), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
}

export const cookieConsultDraftStore: ConsultDraftPort = {
  read: readConsultDraft,
  write: writeConsultDraft,
};
