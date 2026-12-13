import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { ConsultPrepForm } from '@/components/organisms/consult-prep-form';
import { readConsultDraft } from '@/domains/consult/application/consultService';
import { loadMyPetsPage } from '@/domains/my/interface/actions';

export default function ConsultPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <ConsultPrepLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ConsultPrepLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [draft, query, loaded] = await Promise.all([
    readConsultDraft(),
    searchParams,
    loadMyPetsPage(),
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
        petMessage={loaded.ok ? '' : loaded.message}
      />
    </>
  );
}
