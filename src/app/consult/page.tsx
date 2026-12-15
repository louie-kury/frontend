import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { ConsultPrepForm } from '@/components/organisms/consult-prep-form';
import { readConsultDraft } from '@/domains/consult/application/consultService';
import { loadConsultCatalog } from '@/domains/consult/infrastructure/spring/consultCatalog';
import { loadMyPetsPage } from '@/domains/my/interface/actions';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ConsultPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ConsultPrepLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ConsultPrepLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [draft, query, loaded, catalog] = await Promise.all([
    readConsultDraft(),
    searchParams,
    loadMyPetsPage(),
    loadConsultCatalog(),
  ]);
  const pets = loaded.ok ? loaded.pets : [];
  const selected = pets.find((pet) => pet.id === draft.petId) ?? pets[0];
  const next =
    selected && (draft.petId !== selected.id || draft.petName !== selected.name)
      ? { ...draft, petId: selected.id, petName: selected.name }
      : draft;
  return (
    <>
      <ReplacedSessionOnce replaced={loaded.replaced} />
      <ConsultPrepForm
        draft={next}
        notice={query.notice === 'address'}
        pets={pets}
        signedOut={loaded.signedOut}
        departments={catalog.departments}
        symptomChoices={catalog.symptoms}
      />
    </>
  );
}
