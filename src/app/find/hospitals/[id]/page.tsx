import { Suspense } from 'react';
import { FindHospitalDetail } from '@/components/organisms/find-hospital-detail';

export default function HospitalPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FindHospitalDetail id={id} />;
}
