import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPetForm } from '@/components/organisms/my-pet-form';
import { NewPetSkeleton } from '@/components/organisms/new-pet-skeleton';
import { loadPetOptions } from '@/domains/my/interface/actions';

export default function NewPetPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<NewPetSkeleton />}>
      <NewPetLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function NewPetLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [query, options] = await Promise.all([searchParams, loadPetOptions()]);
  return (
    <MyGate>
      <MyPetForm
        error={query.error || (options.ok ? undefined : 'catalog')}
        speciesOptions={options.species}
        breeds={options.breeds}
      />
    </MyGate>
  );
}
