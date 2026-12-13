import { Suspense } from 'react';
import { FindVetDetail } from '@/components/organisms/find-vet-detail';

export default function VetPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FindVetDetail id={id} />;
}
