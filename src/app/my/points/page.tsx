import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPoints } from '@/components/organisms/my-points';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function PointsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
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
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = firstQuery(await searchParams);
  const tab = query.tab === 'use' ? 'use' : 'buy';
  return (
    <MyGate>
      <MyPoints notice={query.notice} tab={tab} />
    </MyGate>
  );
}
