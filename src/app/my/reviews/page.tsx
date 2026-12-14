import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyReviews } from '@/components/organisms/my-reviews';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; tab?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ReviewsLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewsLoader({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; tab?: string }>;
}) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyReviews notice={query.notice} initialTab={query.tab} />
    </MyGate>
  );
}
