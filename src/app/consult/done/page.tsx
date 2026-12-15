import { ConsultDoneForm } from '@/components/organisms/consult-done-form';
import { readConsultVet } from '@/domains/consult/application/consultChat';
import {
  readConsultDraft,
  readConsultVetScore,
} from '@/domains/consult/application/consultService';

export default async function ConsultDonePage() {
  const draft = await readConsultDraft();
  const [vet, vetScore] = await Promise.all([
    readConsultVet(draft.requestUuid).catch(() => null),
    readConsultVetScore(draft.requestUuid).catch(() => null),
  ]);
  return (
    <ConsultDoneForm
      draft={{ ...draft, overlay: '', vetScore: vetScore ?? draft.vetScore }}
      vet={vet}
    />
  );
}
