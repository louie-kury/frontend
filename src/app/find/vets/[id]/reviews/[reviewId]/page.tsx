import { Suspense } from 'react';
import { FindVetReview } from '@/components/organisms/find-vet-review';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function VetReviewPage({
  params,
}: {
  params: Promise<{ id: string; reviewId: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string; reviewId: string }> }) {
  const { id, reviewId } = await params;
  return <FindVetReview vetId={id} reviewId={reviewId} />;
}
