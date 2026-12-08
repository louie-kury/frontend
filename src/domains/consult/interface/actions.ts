'use server';

import {
  pollConsultMatch as runPollConsultMatch,
  rematchConsult as runRematchConsult,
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

export async function submitConsultPrep(state: ConsultPrepState, formData: FormData) {
  return runSubmitConsultPrep(state, formData);
}

export async function submitConsultAddress(formData: FormData) {
  return runSubmitConsultAddress(formData);
}

export async function saveConsultLocation(formData: FormData) {
  return runSaveConsultLocation(formData);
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
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return { line: '', parcel: '' };
  }
  return reverseGeocode(lat, lng);
}

export async function shareConsultEmergencyLocation(input: {
  centerId: string;
  lat: number;
  lng: number;
}) {
  if (!Number.isFinite(input.lat) || !Number.isFinite(input.lng)) {
    return { ok: false as const, reason: 'unknown-center' as const };
  }
  if (input.lat < -90 || input.lat > 90 || input.lng < -180 || input.lng > 180) {
    return { ok: false as const, reason: 'unknown-center' as const };
  }
  return shareEmergencyLocation(consultEmergency, input);
}
