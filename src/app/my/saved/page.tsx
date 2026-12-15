import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MySaved } from '@/components/organisms/my-saved';
import { loadHospitalBookmarks } from '@/domains/find/interface/bookmarkActions';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function SavedPage({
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
  return (
    <MyGate>
      <MySaved
        tab={query.tab === 'hospital' ? 'hospital' : 'vet'}
        sort={query.sort ?? '최신등록 순'}
        hospitals={await loadHospitalBookmarks()}
      />
    </MyGate>
  );
}
