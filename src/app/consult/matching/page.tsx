import { Suspense } from 'react';
import { pollConsultMatch } from '@/domains/consult/interface/actions';
import { readConsultMatchView } from '@/domains/consult/application/consultFlow';
import { ConsultMatchingBody } from '@/components/organisms/consult-matching-body';
import { ScreenForm } from '@/components/ui/screen';
import { consultPet } from '@/domains/consult/domain/catalog';
import { readConsultDraft } from '@/domains/consult/application/consultService';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ConsultMatchingPage() {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ConsultMatchingLoader />
    </Suspense>
  );
}

async function ConsultMatchingLoader() {
  const match = await readConsultMatchView();
  const draft = await readConsultDraft();
  const pet = consultPet(draft.petId, draft.petName);

  return (
    <ScreenForm action={pollConsultMatch} className="relative">
      <ConsultMatchingBody
        status={match.status}
        requestUuid={match.requestUuid}
        name={pet.name}
        meta={pet.meta}
        message={match.message}
      />
    </ScreenForm>
  );
}
