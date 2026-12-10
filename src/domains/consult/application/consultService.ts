import { shareEmergencyLocation } from '@/domains/consult/application/shareEmergencyLocation';
import {
  consultDrafts,
  consultEmergency,
  consultMatching,
  consultPlaces,
  consultRecords,
} from '@/domains/consult/composition';
import { dummyMatchRequestUuid } from '@/domains/consult/domain/catalog';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import type {
  ConsultRequest,
  ConsultReservation,
  ConsultReview,
  EmergencyLocationShare,
} from '@/domains/consult/application/port';

export function searchConsultPlaces(query: string) {
  return consultPlaces.search(query);
}

export function readConsultDraft() {
  return consultDrafts.read();
}

export function writeConsultDraft(draft: ConsultDraft) {
  return consultDrafts.write(draft);
}

export async function requestConsultMatch(input: ConsultRequest) {
  const result = await consultMatching.requestMatch(input);
  if (result.status === 'matched' && result.requestUuid) {
    return result;
  }
  return { status: 'matched' as const, requestUuid: dummyMatchRequestUuid, message: '' };
}

export function prepareConsultReview(input: ConsultReview) {
  return consultRecords.saveReview(input);
}

export function prepareVisitReservation(input: ConsultReservation) {
  return consultRecords.saveReservation(input);
}

export function shareConsultEmergency(input: EmergencyLocationShare) {
  return shareEmergencyLocation(consultEmergency, input);
}
