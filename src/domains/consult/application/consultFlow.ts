import { redirect } from 'next/navigation';
import {
  prepareConsultReview,
  prepareVisitReservation,
  readConsultDraft,
  requestConsultMatch,
  writeConsultDraft,
} from '@/domains/consult/application/consultService';
import {
  consultPlaces,
  recentAddressSeed,
  type ConsultMethod,
} from '@/domains/consult/domain/catalog';
import {
  initialConsultDraft,
  parseConsultMessages,
  readConsultText,
  type ConsultDraft,
  type ConsultOverlay,
  type ConsultPanel,
  type ConsultPrepState,
  type ConsultUrgency,
} from '@/domains/consult/domain/model';
import {
  consultMessageSchema,
  consultReviewSchema,
  consultReserveSchema,
  consultStartSchema,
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
  return {
    ...current,
    petId: readPet(readConsultText(formData, 'petId')),
    urgency: readUrgency(readConsultText(formData, 'urgency')),
    department: readConsultText(formData, 'department'),
    criteria: readConsultText(formData, 'criteria'),
    symptoms: readConsultText(formData, 'symptoms'),
    method: readMethod(readConsultText(formData, 'method')),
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

function clockLabel() {
  const now = new Date();
  const hour = now.getHours();
  const minute = String(now.getMinutes()).padStart(2, '0');
  const mark = hour < 12 ? '오전' : '오후';
  const shown = hour % 12 || 12;
  return `${mark} ${shown}:${minute}`;
}

export async function submitConsultPrep(
  state: ConsultPrepState,
  formData: FormData,
): Promise<ConsultPrepState> {
  const current = await readConsultDraft();
  const draft = draftFromPrep(formData, current);
  const { intent, payload } = splitIntent(formData);

  if (intent === 'open-address') {
    await writeConsultDraft(draft);
    redirect('/consult/address');
  }

  if (intent === 'start') {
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
      return { fieldError: parsed.error.issues[0]?.message ?? '상담 정보를 확인해 주세요.' };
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
    const line = readConsultText(formData, 'foundAddress').trim();
    if (!line) {
      redirect('/consult/address');
    }
    await writeConsultDraft({
      ...current,
      addressId: 'found',
      addressLabel: '주소',
      addressLine: line,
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

export async function saveConsultLocation(formData: FormData) {
  const current = await readConsultDraft();
  const line = readConsultText(formData, 'addressLine').trim();
  if (!line) {
    redirect('/consult/address');
  }
  await writeConsultDraft({
    ...current,
    addressId: 'location',
    addressLabel: '현재 위치',
    addressLine: line,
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
    if (!method || method === state.method) {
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
    const parsed = consultMessageSchema.safeParse(readConsultText(formData, 'draftMessage'));
    if (!parsed.success) {
      const saved = { ...next, overlay: '' as const };
      await writeConsultDraft(saved);
      return saved;
    }
    const lines = parseConsultMessages(next.extraMessages);
    lines.push({ from: 'me', text: parsed.data, time: clockLabel() });
    const saved = { ...next, extraMessages: JSON.stringify(lines), overlay: '' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'open-end') {
    const saved = { ...next, overlay: 'end' as const };
    await writeConsultDraft(saved);
    return saved;
  }

  if (intent === 'open-extend') {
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
