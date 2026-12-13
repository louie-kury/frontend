import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyInquiryForm } from '@/components/organisms/my-inquiry-form';

export default function NewInquiryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <NewInquiryLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function NewInquiryLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyInquiryForm error={query.error} />
    </MyGate>
  );
}
