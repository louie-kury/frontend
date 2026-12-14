import { Suspense } from 'react';
import { FindHospitalDetail } from '@/components/organisms/find-hospital-detail';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function HospitalPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FindHospitalDetail id={id} />;
}
