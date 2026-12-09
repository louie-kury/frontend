import { ConsultDoneForm } from '@/components/organisms/consult-done-form';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default async function ConsultDonePage() {
  const draft = await readConsultDraft();
  return <ConsultDoneForm draft={{ ...draft, overlay: '' }} />;
}
