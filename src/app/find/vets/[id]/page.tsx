import { Suspense } from 'react';
import { FindVetDetail } from '@/components/organisms/find-vet-detail';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function VetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FindVetDetail id={id} />;
}
