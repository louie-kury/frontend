import { pollConsultMatch } from '@/domains/consult/interface/actions';
import { ConsultMatchingBody } from '@/components/organisms/consult-matching-body';
import { ScreenForm } from '@/components/ui/screen';
import { consultPet } from '@/domains/consult/domain/catalog';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default async function ConsultMatchingPage() {
  const draft = await readConsultDraft();
  const pet = consultPet(draft.petId);

  return (
    <ScreenForm action={pollConsultMatch} className="relative">
      <ConsultMatchingBody name={pet.name} meta={pet.meta} />
    </ScreenForm>
  );
}
