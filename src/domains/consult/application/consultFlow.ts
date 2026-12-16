import { redirect } from 'next/navigation';
import {
  consultRoomIsClosed,
  finishConsultChat,
  releaseFinishedConsult,
  readConsultVet,
  sendConsultChatLine,
} from '@/domains/consult/application/consultChat';
import { writeCallSignal } from '@/domains/consult/infrastructure/mongo/consultSignal';
import {
  cancelConsultMatch,
  prepareConsultReview,
  prepareVisitReservation,
  recordConsultBlock,
  recordConsultRating,
  recordConsultReport,
  readConsultDraft,
  readConsultMatch,
  requestConsultMatch,
  shareConsultEmergency,
  writeConsultDraft,
} from '@/domains/consult/application/consultService';
import {
  consultPlaces,
  recentAddressSeed,
  type ConsultMethod,
} from '@/domains/consult/domain/catalog';
import {
  emergencyDistanceKm,
  formatEmergencyDistance,
  nearestEmergencyCenterByPoint,
} from '@/domains/consult/domain/emergencyCenter';
import {
  initialConsultDraft,
  readConsultText,
  type ConsultDraft,
  type ConsultLocationStatus,
  type ConsultOverlay,
  type ConsultPanel,
  type ConsultPrepState,
  type ConsultUrgency,
} from '@/domains/consult/domain/model';
import type { ConsultMatchResult, ConsultRequest } from '@/domains/consult/application/port';
import { loadPets } from '@/domains/my/application/profilePets';
import { petGateway } from '@/domains/my/composition';
import { readApiSession } from '@/lib/apiSession';
import {
  consultAddressLineSchema,
  consultCriteriaSchema,
  consultDepartmentSchema,
  consultLocateFailureSchema,
  consultMessageSchema,
  consultPetSchema,
  consultPointSchema,
  consultReviewSchema,
  consultReserveSchema,
  consultStartSchema,
  consultSymptomSchema,
  consultUrgencySchema,
} from '@/schema/consultSchema';

function readPet(value: string) {
  const id = value.trim();
  if (!id || id.length > 64) return '';
  return id;
}

async function ownedPet(petId: string) {
  const session = await readApiSession();
  if (!session || !petId) return null;
  const result = await loadPets(petGateway, session);
  if (!result.ok) return null;
  return result.pets.find((pet) => pet.id === petId) ?? null;
}

function readUrgency(value: string): ConsultUrgency {
  return value === 'emergency' ? 'emergency' : 'normal';
}

function readMethod(value: string): ConsultMethod | '' {
  if (value === 'voice' || value === 'chat' || value === 'video') {
    return value;
  }
  return '';
}

function readPanel(value: string): ConsultPanel {
  if (value === 'chat' || value === 'memo') {
    return value;
  }
  return '';
}

function readOverlay(value: string): ConsultOverlay {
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

function splitIntent(formData: FormData) {
  const rawIntent = readConsultText(formData, 'intent');
  const separator = rawIntent.indexOf(':');
  const intent = separator === -1 ? rawIntent : rawIntent.slice(0, separator);
  const payload = separator === -1 ? '' : rawIntent.slice(separator + 1);
  return { intent, payload };
}

function draftFromPrep(formData: FormData, current: ConsultDraft): ConsultDraft {
  const petId = readConsultText(formData, 'petId');
  const urgency = readConsultText(formData, 'urgency');
  const method = readConsultText(formData, 'method');
  return {
    ...current,
    ...(petId ? { petId: readPet(petId) } : {}),
    ...(urgency ? { urgency: readUrgency(urgency) } : {}),
    ...(formData.has('department') ? { department: readConsultText(formData, 'department') } : {}),
    ...(formData.has('criteria') ? { criteria: readConsultText(formData, 'criteria') } : {}),
    ...(formData.has('symptoms') ? { symptoms: readConsultText(formData, 'symptoms') } : {}),
    ...(method ? { method: readMethod(method) } : {}),
    addressId: readConsultText(formData, 'addressId') || current.addressId,
    addressLabel: readConsultText(formData, 'addressLabel') || current.addressLabel,
    addressLine: readConsultText(formData, 'addressLine') || current.addressLine,
    recentIds: readConsultText(formData, 'recentIds') || current.recentIds,
    addressQuery: '',
    overlay: '',
    fieldError: '',
    seq: current.seq + 1,
  };
}

async function alignDraftPet(state: ConsultPrepState, current: ConsultDraft) {
  if (!state.petId || (state.petId === current.petId && state.petName === current.petName)) {
    return current;
  }
  const pet = await ownedPet(state.petId);
  if (!pet || (pet.id === current.petId && pet.name === current.petName)) {
    return current;
  }
  return { ...current, petId: pet.id, petName: pet.name };
}

async function savePrep(current: ConsultDraft, patch: Partial<ConsultDraft>) {
  const next = { ...current, ...patch, fieldError: '', seq: current.seq + 1 };
  await writeConsultDraft(next);
  return next;
}

function prepView(state: ConsultPrepState, draft: ConsultDraft): ConsultPrepState {
  return { ...state, ...draft };
}

function fieldErrorOf(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? '입력값을 확인해 주세요.';
}

export async function submitConsultPrep(
  state: ConsultPrepState,
  formData: FormData,
): Promise<ConsultPrepState> {
  const current = await alignDraftPet(state, await readConsultDraft());
  const { intent, payload } = splitIntent(formData);

  if (intent === 'set-pet') {
    const parsed = consultPetSchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    const pet = await ownedPet(parsed.data);
    if (!pet) {
      return { ...state, fieldError: '등록한 반려동물을 선택해 주세요.' };
    }
    return prepView(state, await savePrep(current, { petId: pet.id, petName: pet.name }));
  }

  if (intent === 'set-urgency') {
    const parsed = consultUrgencySchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    return prepView(state, await savePrep(current, { urgency: parsed.data }));
  }

  if (intent === 'set-department') {
    const parsed = consultDepartmentSchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    return prepView(state, await savePrep(current, { department: parsed.data }));
  }

  if (intent === 'set-criteria') {
    const parsed = consultCriteriaSchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    return prepView(state, await savePrep(current, { criteria: parsed.data }));
  }

  if (intent === 'set-symptoms') {
    const parsed = consultSymptomSchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    return prepView(state, await savePrep(current, { symptoms: parsed.data }));
  }

  if (intent === 'locate' || intent === 'share-location') {
    const parsed = consultPointSchema.safeParse({
      lat: readConsultText(formData, 'lat'),
      lng: readConsultText(formData, 'lng'),
    });
    if (!parsed.success) {
      return { ...state, locationStatus: 'unavailable', distanceLabel: '', fieldError: '' };
    }
    const center = nearestEmergencyCenterByPoint(parsed.data.lat, parsed.data.lng);
    const next = await savePrep(current, {
      urgency: 'emergency',
      userLat: parsed.data.lat,
      userLng: parsed.data.lng,
    });
    const shared =
      intent === 'share-location'
        ? await shareConsultEmergency({
            centerId: center.id,
            lat: parsed.data.lat,
            lng: parsed.data.lng,
          })
        : null;
    return {
      ...prepView(state, next),
      locationStatus: 'found',
      distanceLabel: formatEmergencyDistance(
        emergencyDistanceKm(center, parsed.data.lat, parsed.data.lng),
      ),
      userLat: parsed.data.lat,
      userLng: parsed.data.lng,
      shareStatus: shared ? (shared.ok ? 'sent' : 'blocked') : '',
    };
  }

  if (intent === 'locate-failed') {
    const parsed = consultLocateFailureSchema.safeParse(readConsultText(formData, 'reason'));
    const next = await savePrep(current, { urgency: 'emergency' });
    return {
      ...prepView(state, next),
      locationStatus: parsed.success ? parsed.data : 'unavailable',
      distanceLabel: '',
      userLat: null,
      userLng: null,
      shareStatus: '',
    };
  }

  if (intent === 'open-address') {
    await writeConsultDraft(draftFromPrep(formData, current));
    redirect('/consult/address');
  }

  if (intent === 'start') {
    const draft = draftFromPrep(formData, current);
    const method = readMethod(payload);
    const parsed = consultStartSchema.safeParse({
      petId: draft.petId,
      urgency: draft.urgency,
      department: draft.department,
      criteria: draft.criteria,
      symptoms: draft.symptoms,
      method,
      addressLine: draft.addressLine,
    });
    if (!parsed.success) {
      return { ...prepView(state, draft), fieldError: fieldErrorOf(parsed.error) };
    }
    const pet = await ownedPet(parsed.data.petId);
    if (!pet) {
      return { ...prepView(state, draft), fieldError: '등록한 반려동물을 선택해 주세요.' };
    }
    const next = {
      ...draft,
      petId: pet.id,
      petName: pet.name,
      urgency: 'normal' as const,
      method: parsed.data.method,
      fieldError: '',
      overlay: '' as const,
    };
    const result = await persistConsultMatch(next, {
      ...parsed.data,
      petId: pet.id,
      petName: pet.name,
      requestUuid: draft.requestUuid,
    });
    redirectAfterConsultMatch(result);
  }

  return state;
}

export async function submitConsultAddress(formData: FormData) {
  const current = await readConsultDraft();
  const { intent, payload } = splitIntent(formData);

  if (intent === 'save-found-address') {
    const parsed = consultAddressLineSchema.safeParse(readConsultText(formData, 'foundAddress'));
    if (!parsed.success) {
      redirect('/consult/address');
    }
    await writeConsultDraft({
      ...current,
      addressId: 'found',
      addressLabel: '주소',
      addressLine: parsed.data,
      addressQuery: '',
    });
    redirect('/consult?notice=address');
  }

  if (intent === 'clear-recent') {
    await writeConsultDraft({ ...current, recentIds: 'home', addressQuery: '' });
    redirect('/consult/address');
  }

  if (intent === 'remove-recent') {
    const kept = current.recentIds
      .split(',')
      .map((id) => id.trim())
      .filter((id) => id && id !== payload);
    await writeConsultDraft({ ...current, recentIds: kept.join(','), addressQuery: '' });
    redirect('/consult/address');
  }

  if (intent === 'pick-address') {
    const recent = recentAddressSeed.find((item) => item.id === payload);
    const found = consultPlaces.find((place) => place.id === payload);
    await writeConsultDraft({
      ...current,
      addressId: payload,
      addressLabel: recent?.name ?? found?.name ?? current.addressLabel,
      addressLine: recent?.line ?? found?.line ?? current.addressLine,
      addressQuery: '',
    });
    redirect('/consult?notice=address');
  }

  if (intent === 'open-location') {
    await writeConsultDraft({ ...current, addressQuery: '' });
    redirect('/consult/address/location');
  }
}

export type ConsultLocationPreview = {
  fieldError: string;
  locationStatus: ConsultLocationStatus;
};

export async function previewConsultLocation(
  _state: ConsultLocationPreview,
  formData: FormData,
): Promise<ConsultLocationPreview> {
  if (readConsultText(formData, 'intent') === 'locate-failed') {
    const parsed = consultLocateFailureSchema.safeParse(readConsultText(formData, 'reason'));
    return {
      fieldError: '',
      locationStatus: parsed.success ? parsed.data : 'unavailable',
    };
  }
  const parsed = consultPointSchema.safeParse({
    lat: readConsultText(formData, 'lat'),
    lng: readConsultText(formData, 'lng'),
  });
  if (!parsed.success) {
    return { fieldError: '위치를 확인해 주세요.', locationStatus: 'unavailable' };
  }
  const params = new URLSearchParams({
    lat: String(parsed.data.lat),
    lng: String(parsed.data.lng),
  });
  redirect(`/consult/address/location?${params.toString()}`);
}

export async function saveConsultLocation(formData: FormData) {
  const current = await readConsultDraft();
  const parsed = consultAddressLineSchema.safeParse(readConsultText(formData, 'addressLine'));
  if (!parsed.success) {
    redirect('/consult/address');
  }
  const lat = Number(readConsultText(formData, 'lat'));
  const lng = Number(readConsultText(formData, 'lng'));
  await writeConsultDraft({
    ...current,
    addressId: 'location',
    addressLabel: '현재 위치',
    addressLine: parsed.data,
    addressQuery: '',
    userLat: Number.isFinite(lat) ? lat : current.userLat,
    userLng: Number.isFinite(lng) ? lng : current.userLng,
  });
  redirect('/consult?notice=address');
}

function matchFields(current: ConsultDraft) {
  return {
    petId: current.petId,
    urgency: 'normal' as const,
    department: current.department,
    criteria: current.criteria,
    symptoms: current.symptoms,
    method: current.method,
    addressLine: current.addressLine,
  };
}

async function persistConsultMatch(current: ConsultDraft, input: ConsultRequest) {
  await releaseFinishedConsult(current.requestUuid);
  const result = await requestConsultMatch({
    ...input,
    userLat: current.userLat,
    userLng: current.userLng,
  });
  await writeConsultDraft({
    ...current,
    petId: input.petId,
    petName: input.petName ?? current.petName,
    requestUuid: result.requestUuid,
    fieldError: result.status === 'failed' ? result.message : '',
    overlay: '',
  });
  return result;
}

function redirectAfterConsultMatch(result: ConsultMatchResult): never {
  if (result.status === 'matched') {
    redirect('/consult/session');
  }
  redirect('/consult/matching');
}

export async function readConsultMatchView() {
  const current = await readConsultDraft();
  const parsed = consultStartSchema.safeParse(matchFields(current));
  if (!parsed.success) {
    return { status: 'invalid' as const, requestUuid: '', message: '' };
  }
  const pet = await ownedPet(parsed.data.petId);
  if (!pet) {
    return { status: 'invalid' as const, requestUuid: '', message: '' };
  }
  if (!current.requestUuid) {
    if (current.fieldError) {
      return { status: 'failed' as const, requestUuid: '', message: current.fieldError };
    }
    return { status: 'invalid' as const, requestUuid: '', message: '' };
  }
  const match = await readConsultMatch(current.requestUuid);
  if (!match) {
    return {
      status: 'failed' as const,
      requestUuid: current.requestUuid,
      message: current.fieldError || '매칭 요청을 확인하지 못했습니다.',
    };
  }
  return match;
}

export async function pollConsultMatch() {
  const current = await readConsultDraft();
  if (!current.requestUuid) {
    redirect('/consult');
  }
  const match = await readConsultMatch(current.requestUuid);
  if (!match) {
    redirect('/consult?notice=match-failed');
  }
  if (match.status === 'matched') {
    redirect('/consult/session');
  }
}

export async function rematchConsult() {
  const current = await readConsultDraft();
  const parsed = consultStartSchema.safeParse(matchFields(current));
  if (!parsed.success) {
    redirect('/consult');
  }
  const pet = await ownedPet(parsed.data.petId);
  if (!pet) {
    redirect('/consult');
  }
  const result = await persistConsultMatch(
    { ...current, petId: pet.id, petName: pet.name },
    {
      ...parsed.data,
      petId: pet.id,
      petName: pet.name,
      requestUuid: '',
    },
  );
  redirectAfterConsultMatch(result);
}

export async function stopConsultMatch() {
  const current = await readConsultDraft();
  await cancelConsultMatch(current.requestUuid);
  await writeConsultDraft({ ...current, requestUuid: '', fieldError: '', overlay: '' });
  redirect('/consult');
}

export async function submitConsultSession(
  state: ConsultDraft,
  formData: FormData,
): Promise<ConsultDraft> {
  const { intent, payload } = splitIntent(formData);
  const next: ConsultDraft = {
    ...state,
    panel: formData.has('panel') ? readPanel(readConsultText(formData, 'panel')) : state.panel,
    memo: formData.has('memo') ? readConsultText(formData, 'memo') : state.memo,
    extraMessages: readConsultText(formData, 'extraMessages') || state.extraMessages,
    overlay: readOverlay(readConsultText(formData, 'overlay')) || state.overlay,
    fieldError: '',
    seq: state.seq + 1,
  };

  if (intent === 'set-method') {
    const method = readMethod(payload);
    if (!method || method === state.method || (await consultRoomIsClosed(state.requestUuid))) {
      return state;
    }
    const saved = { ...next, method, panel: '' as const, overlay: '' as const };
    const roomId = readConsultText(formData, 'roomId');
    if (roomId) await writeCallSignal(roomId, 'caregiver', { kind: 'method', method });
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'set-panel') {
    const saved = { ...next, panel: readPanel(payload), overlay: '' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'send') {
    if (await consultRoomIsClosed(state.requestUuid)) {
      return state;
    }
    const parsed = consultMessageSchema.safeParse(readConsultText(formData, 'draftMessage'));
    if (!parsed.success) {
      const saved = { ...next, overlay: '' as const };
      await writeConsultDraft(saved);
      return saved;
    }
    const roomId = readConsultText(formData, 'roomId');
    await sendConsultChatLine({ roomId, text: parsed.data });
    const saved = { ...next, overlay: '' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'open-end') {
    const saved = { ...next, overlay: 'end' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'open-extend') {
    if (await consultRoomIsClosed(state.requestUuid)) {
      return state;
    }
    const saved = { ...next, overlay: 'extend' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'close') {
    const saved = { ...next, overlay: '' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'confirm-end') {
    try {
      await writeConsultDraft({ ...next, overlay: '' as const, panel: '' as const });
      await finishConsultChat();
    } catch {
      // 상담실 저장이 실패해도 종료 화면으로 넘어간다.
    }
    redirect('/consult/done');
  }

  await writeConsultDraft(next);
  return next;
}

export async function submitConsultDone(
  state: ConsultDraft,
  formData: FormData,
): Promise<ConsultDraft> {
  const { intent, payload } = splitIntent(formData);
  const review = formData.has('review')
    ? readConsultText(formData, 'review').slice(0, 200)
    : state.review;
  const ratingText = readConsultText(formData, 'rating');
  const ratingValue = Number(ratingText);
  const next: ConsultDraft = {
    ...state,
    review,
    rating:
      ratingText && Number.isFinite(ratingValue)
        ? Math.min(5, Math.max(0, ratingValue))
        : state.rating,
    fieldError: '',
    seq: state.seq + 1,
  };

  if (intent === 'open-sheet') {
    const overlay: ConsultOverlay =
      payload === 'review' || payload === 'reserve' || payload === 'report' ? payload : '';
    const saved = { ...next, overlay };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'close') {
    const saved = { ...next, overlay: '' as const, fieldError: '' };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'set-rating') {
    const rating = Number(payload);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return next;
    }
    const saved = { ...next, rating, overlay: 'review' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'submit-review') {
    const parsed = consultReviewSchema.safeParse({ rating: next.rating, review: next.review });
    if (!parsed.success) {
      return { ...next, overlay: 'review', fieldError: parsed.error.issues[0]?.message ?? '' };
    }
    prepareConsultReview(parsed.data);
    const recorded = await recordConsultRating({
      requestUuid: state.requestUuid,
      score: parsed.data.rating,
      note: parsed.data.review,
    });
    if (!recorded.ok) {
      return {
        ...next,
        overlay: 'review' as const,
        fieldError: recorded.message,
        reviewSaved: false,
      };
    }
    const saved = {
      ...next,
      overlay: '' as const,
      fieldError: '',
      reviewSaved: true,
      vetScore: recorded.vetScore,
    };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'submit-report') {
    const reason = readConsultText(formData, 'reason').trim();
    if (!reason) {
      return { ...next, overlay: 'report', fieldError: '신고 사유를 입력해 주세요.' };
    }
    const recorded = await recordConsultReport({ requestUuid: state.requestUuid, reason });
    if (!recorded.ok) {
      return { ...next, overlay: 'report', fieldError: recorded.message };
    }
    const saved = { ...next, overlay: 'reported' as const, fieldError: '' };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'block-vet') {
    const recorded = await recordConsultBlock(state.requestUuid);
    if (!recorded.ok) {
      return { ...next, fieldError: recorded.message };
    }
    const saved = { ...next, overlay: 'blocked' as const, fieldError: '' };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'submit-reserve') {
    const assigned = await readConsultVet(state.requestUuid).catch(() => null);
    const parsed = consultReserveSchema.safeParse({
      vetName: assigned?.name || '',
      clinic: assigned?.clinic || '',
      address: assigned?.address || assigned?.clinic || '',
    });
    if (!parsed.success) {
      return { ...next, overlay: 'reserve', fieldError: '예약 정보를 확인해 주세요.' };
    }
    prepareVisitReservation(parsed.data);
    const saved = { ...next, overlay: 'reserved' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'restart') {
    const saved = {
      ...initialConsultDraft,
      addressId: state.addressId,
      addressLabel: state.addressLabel,
      addressLine: state.addressLine,
      recentIds: state.recentIds,
      seq: next.seq,
    };
    await writeConsultDraft(saved);
    redirect('/consult');
  }

  return next;
}
