import { Suspense } from 'react';
import { VisitReserve } from '@/components/organisms/visit-reserve';

export default function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{ hospital?: string; vet?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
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
