import { ConsultDoneForm } from '@/components/organisms/consult-done-form';
import { readConsultVet } from '@/domains/consult/application/consultChat';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default async function ConsultDonePage() {
  const draft = await readConsultDraft();
  const vet = await readConsultVet(draft.requestUuid).catch(() => null);
  return <ConsultDoneForm draft={{ ...draft, overlay: '' }} vet={vet} />;
}
