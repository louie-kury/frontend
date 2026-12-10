import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPointCharge } from '@/components/organisms/my-point-charge';

export default function ChargePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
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
