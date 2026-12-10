import { Suspense } from 'react';
import { FindVets } from '@/components/organisms/find-vets';
import { firstQuery } from '@/lib/query';

export default function FindVetsPage({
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
  return <FindVets query={firstQuery(await searchParams)} />;
}
