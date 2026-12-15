import { Suspense } from 'react';
import { FindHospitals } from '@/components/organisms/find-hospitals';
import { loadBookmarkedHospitalIds } from '@/domains/find/interface/bookmarkActions';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function FindPage({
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
  return (
    <FindHospitals
      query={firstQuery(await searchParams)}
      bookmarkedIds={await loadBookmarkedHospitalIds()}
    />
  );
}
