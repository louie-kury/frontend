import { Suspense } from 'react';
import { FindVetReviews } from '@/components/organisms/find-vet-reviews';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

const sorts = ['최신순', '별점 높은 순', '별점 낮은 순'] as const;

export default function VetReviewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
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
  const sort = sorts.includes(query.sort as (typeof sorts)[number])
    ? (query.sort as (typeof sorts)[number])
    : '최신순';
  return <FindVetReviews id={id} sort={sort} />;
}
