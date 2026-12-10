'use server';

import {
  pollConsultMatch as runPollConsultMatch,
  rematchConsult as runRematchConsult,
  previewConsultLocation as runPreviewConsultLocation,
  saveConsultLocation as runSaveConsultLocation,
  stopConsultMatch as runStopConsultMatch,
  submitConsultAddress as runSubmitConsultAddress,
  submitConsultDone as runSubmitConsultDone,
  submitConsultPrep as runSubmitConsultPrep,
  submitConsultSession as runSubmitConsultSession,
} from '@/domains/consult/application/consultFlow';
import { shareEmergencyLocation } from '@/domains/consult/application/shareEmergencyLocation';
import { reverseGeocode } from '@/domains/consult/infrastructure/geo/reverseGeocode';
import { consultEmergency } from '@/domains/consult/composition';
import type { ConsultDraft, ConsultPrepState } from '@/domains/consult/domain/model';
import { consultEmergencyShareSchema, consultPointSchema } from '@/schema/consultSchema';
import type { ConsultLocationPreview } from '@/domains/consult/application/consultFlow';

export async function submitConsultPrep(state: ConsultPrepState, formData: FormData) {
  return runSubmitConsultPrep(state, formData);
}

export async function submitConsultAddress(formData: FormData) {
  return runSubmitConsultAddress(formData);
}

export async function saveConsultLocation(formData: FormData) {
  return runSaveConsultLocation(formData);
}

export async function previewConsultLocation(state: ConsultLocationPreview, formData: FormData) {
  return runPreviewConsultLocation(state, formData);
}

export async function pollConsultMatch() {
  return runPollConsultMatch();
}

export async function rematchConsult() {
  return runRematchConsult();
}

export async function stopConsultMatch() {
  return runStopConsultMatch();
}

export async function submitConsultSession(state: ConsultDraft, formData: FormData) {
  return runSubmitConsultSession(state, formData);
}

export async function submitConsultDone(state: ConsultDraft, formData: FormData) {
  return runSubmitConsultDone(state, formData);
}

export async function lookupConsultPlace(lat: number, lng: number) {
  const parsed = consultPointSchema.safeParse({ lat: String(lat), lng: String(lng) });
  if (!parsed.success) {
    return { line: '', parcel: '' };
  }
  return reverseGeocode(parsed.data.lat, parsed.data.lng);
}

export async function shareConsultEmergencyLocation(input: {
  centerId: string;
  lat: number;
  lng: number;
}) {
  const parsed = consultEmergencyShareSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, reason: 'unknown-center' as const };
  }
  return shareEmergencyLocation(consultEmergency, parsed.data);
}
