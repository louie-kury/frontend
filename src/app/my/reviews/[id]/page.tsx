import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyReviewDetail } from '@/components/organisms/my-review-detail';

export default function ReviewDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ edited?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <ReviewDetailLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ReviewDetailLoader({
  searchParams,
}: {
  searchParams: Promise<{ edited?: string }>;
}) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyReviewDetail edited={query.edited === '1'} />
    </MyGate>
  );
}
