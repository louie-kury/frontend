import { methodOptions, symptomOptions } from '@/domains/consult/domain/catalog';
import type { BoardShare } from '@/domains/board/domain/catalog';

export type ConsultShareInput = {
  symptom?: string;
  method?: string;
  date?: string;
  note?: string;
};

export type ConsultShareDraft = BoardShare & { note: string };

const phone = /\d{2,4}[-.\s]?\d{3,4}[-.\s]?\d{4}/;

export function parseConsultShare(input: ConsultShareInput): ConsultShareDraft | null {
  const symptom = (input.symptom ?? '').trim();
  const method = (input.method ?? '').trim();
  const date = (input.date ?? '').trim();
  const note = (input.note ?? '').trim();
  const symptoms = new Set<string>(symptomOptions);
  const methods = new Set<string>(methodOptions.map((item) => item.label));
  if (!symptoms.has(symptom) || !methods.has(method) || !/^\d{4}\.\d{2}\.\d{2}$/.test(date))
    return null;
  if (note.length > 80 || phone.test(note)) return null;
  return { symptom, method, date, note };
}

export function consultShareId(share: { date: string; symptom: string; method: string }) {
  return `shared-${share.date}-${share.symptom}-${share.method}`.replace(/\s+/g, '');
}
