import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyRefund } from '@/components/organisms/my-refund';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function RefundPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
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
