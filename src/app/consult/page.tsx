import { Suspense } from 'react';
import { ConsultPrepForm } from '@/components/organisms/consult-prep-form';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default function ConsultPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <ConsultPrepLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ConsultPrepLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [draft, query] = await Promise.all([readConsultDraft(), searchParams]);
  return <ConsultPrepForm draft={draft} notice={query.notice === 'address'} />;
}
