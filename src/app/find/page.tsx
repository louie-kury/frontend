import { Suspense } from 'react';
import { FindHospitals } from '@/components/organisms/find-hospitals';
import { firstQuery } from '@/lib/query';

export default function FindPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <FindHospitals query={firstQuery(await searchParams)} />;
}
