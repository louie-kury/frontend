import type { ConsultRecordPort } from '@/domains/consult/application/port';

export const memoryConsultRecordAdapter: ConsultRecordPort = {
  saveReview(input) {
    return { accepted: true as const, ...input };
  },
  saveReservation(input) {
    return { requested: true as const, ...input };
  },
};
