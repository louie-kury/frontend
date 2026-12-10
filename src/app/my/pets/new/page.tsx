import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPetForm } from '@/components/organisms/my-pet-form';

export default function NewPetPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <NewPetLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function NewPetLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyPetForm error={query.error} />
    </MyGate>
  );
}
