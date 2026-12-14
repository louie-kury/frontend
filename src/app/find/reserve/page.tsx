import { Suspense } from 'react';
import { VisitReserve } from '@/components/organisms/visit-reserve';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{ hospital?: string; vet?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({
  searchParams,
}: {
  searchParams: Promise<{ hospital?: string; vet?: string; error?: string }>;
}) {
  const query = await searchParams;
  return <VisitReserve hospitalId={query.hospital} vetId={query.vet} error={query.error} />;
}
