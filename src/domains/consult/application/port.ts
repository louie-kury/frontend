import type { ConsultDraft } from '@/domains/consult/domain/model';
import type { ConsultPlace } from '@/domains/consult/domain/catalog';

export type ConsultRequest = {
  petId: string;
  petName?: string;
  urgency: string;
  department: string;
  criteria: string;
  symptoms: string;
  method: string;
  addressLine: string;
  requestUuid?: string;
  userLat?: number | null;
  userLng?: number | null;
};

export type ConsultMatchResult = {
  status: 'waiting' | 'matched' | 'failed';
  requestUuid: string;
  message: string;
  vetName?: string;
  hospitalName?: string;
};

export type ConsultMatchPort = {
  requestMatch(input: ConsultRequest): Promise<ConsultMatchResult>;
  readMatch(requestUuid: string): Promise<ConsultMatchResult | null>;
  cancelMatch(requestUuid: string): Promise<void>;
};

export type ConsultPlacePort = {
  search(query: string): ConsultPlace[];
};

export type ConsultDraftPort = {
  read(): Promise<ConsultDraft>;
  write(draft: ConsultDraft): Promise<void>;
};

export type ConsultReview = {
  rating: number;
  review: string;
};

export type ConsultReservation = {
  vetName: string;
  clinic: string;
  address: string;
};

export type EmergencyLocationShare = {
  centerId: string;
  lat: number;
  lng: number;
};

export type EmergencyShareResult =
  { ok: true } | { ok: false; reason: 'not-joined' | 'unknown-center' };

export type EmergencyPort = {
  shareLocation(input: EmergencyLocationShare): Promise<EmergencyShareResult>;
};

export type ConsultRecordPort = {
  saveReview(input: ConsultReview): { accepted: true };
  saveReservation(input: ConsultReservation): { requested: true };
};
