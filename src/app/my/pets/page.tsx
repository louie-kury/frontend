import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPetList } from '@/components/organisms/my-pet-list';
import { loadMyPetsPage } from '@/domains/my/interface/actions';

export default function MyPetsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <PetsLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function PetsLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const query = await searchParams;
  const pets = await loadMyPetsPage();
  return (
    <MyGate>
      <ReplacedSessionOnce replaced={pets.replaced} />
      <MyPetList notice={query.notice} pets={pets.pets} error={pets.message} />
    </MyGate>
  );
}
