import type {
  ConsultDraftPort,
  ConsultMatchPort,
  ConsultPlacePort,
  ConsultRecordPort,
  EmergencyPort,
} from '@/domains/consult/application/port';
import { cookieConsultDraftStore } from '@/domains/consult/infrastructure/cookie/draftStore';
import { localPlaceCatalog } from '@/domains/consult/infrastructure/local/placeCatalog';
import { memoryConsultRecordAdapter } from '@/domains/consult/infrastructure/memory/recordAdapter';
import { memoryEmergencyAdapter } from '@/domains/consult/infrastructure/memory/emergencyAdapter';
import { springConsultMatchAdapter } from '@/domains/consult/infrastructure/spring/matchAdapter';

export const consultDrafts: ConsultDraftPort = cookieConsultDraftStore;
export const consultPlaces: ConsultPlacePort = localPlaceCatalog;
export const consultMatching: ConsultMatchPort = springConsultMatchAdapter;
export const consultRecords: ConsultRecordPort = memoryConsultRecordAdapter;
export const consultEmergency: EmergencyPort = memoryEmergencyAdapter;
