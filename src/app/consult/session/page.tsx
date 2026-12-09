import { redirect } from 'next/navigation';
import { ConsultSessionForm } from '@/components/organisms/consult-session-form';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default async function ConsultSessionPage() {
  const draft = await readConsultDraft();
  if (!draft.requestUuid) {
    redirect('/consult');
  }
  return <ConsultSessionForm draft={draft} />;
}
