import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPointCharge } from '@/components/organisms/my-point-charge';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ChargePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ChargeLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ChargeLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyPointCharge error={query.error} />
    </MyGate>
  );
}
