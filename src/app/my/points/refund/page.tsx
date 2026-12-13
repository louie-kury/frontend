import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyRefund } from '@/components/organisms/my-refund';

export default function RefundPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <RefundLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function RefundLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyRefund error={query.error} />
    </MyGate>
  );
}
