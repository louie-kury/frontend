import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { VisitReservationDetail } from '@/components/organisms/visit-reservation-detail';
import { firstQuery } from '@/lib/query';

export default function ReservationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <Loader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams.then(firstQuery)]);
  return (
    <MyGate>
      <VisitReservationDetail id={id} cancelled={query.cancelled === '1'} />
    </MyGate>
  );
}
