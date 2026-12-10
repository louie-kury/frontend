import { redirect } from 'next/navigation';
import {
  consultRoomIsClosed,
  finishConsultChat,
  sendConsultChatLine,
} from '@/domains/consult/application/consultChat';
import {
  prepareConsultReview,
  prepareVisitReservation,
  readConsultDraft,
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

function readPet(value: string): ConsultDraft['petId'] {
  if (value === 'dubu' || value === 'nabi') {
    return value;
  }
  return 'choco';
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
    value === 'reserved'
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
  const current = await readConsultDraft();
  const { intent, payload } = splitIntent(formData);

  if (intent === 'set-pet') {
    const parsed = consultPetSchema.safeParse(payload);
    if (!parsed.success) {
      return { ...state, fieldError: fieldErrorOf(parsed.error) };
    }
    return prepView(state, await savePrep(current, { petId: parsed.data }));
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
    const next = await savePrep(current, { urgency: 'emergency' });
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
    await writeConsultDraft({
      ...draft,
      urgency: 'normal',
      method: parsed.data.method,
      fieldError: '',
    });
    redirect('/consult/matching');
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
  await writeConsultDraft({
    ...current,
    addressId: 'location',
    addressLabel: '현재 위치',
    addressLine: parsed.data,
    addressQuery: '',
  });
  redirect('/consult?notice=address');
}

export async function pollConsultMatch() {
  const current = await readConsultDraft();
  const parsed = consultStartSchema.safeParse({
    petId: current.petId,
    urgency: 'normal',
    department: current.department,
    criteria: current.criteria,
    symptoms: current.symptoms,
    method: current.method,
    addressLine: current.addressLine,
  });
  if (!parsed.success) {
    redirect('/consult');
  }
  const result = await requestConsultMatch(parsed.data);
  await writeConsultDraft({
    ...current,
    requestUuid: result.requestUuid,
    fieldError: '',
    overlay: '',
  });
  redirect('/consult/session');
}

export async function rematchConsult() {
  redirect('/consult/matching');
}

export async function stopConsultMatch() {
  const current = await readConsultDraft();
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
    const saved = { ...next, overlay: '' as const, panel: '' as const };
    await writeConsultDraft(saved);
    try {
      await finishConsultChat();
    } catch {
      // Ending the screen still continues when the chat store is unavailable.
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
    const overlay: ConsultOverlay = payload === 'review' || payload === 'reserve' ? payload : '';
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
    const saved = { ...next, overlay: '' as const, fieldError: '' };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'submit-reserve') {
    const parsed = consultReserveSchema.safeParse({
      vetName: '김길동',
      clinic: '온동물메디컬센터',
      address: '부산 동구 초량중로 30',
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
