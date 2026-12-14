import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { MyGate } from '@/components/molecules/my-gate';
import { MyInquiryForm } from '@/components/organisms/my-inquiry-form';
import { inquiries } from '@/domains/my/domain/catalog';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function EditInquiryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <EditInquiryLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditInquiryLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const inquiry = inquiries.find((item) => item.id === id);
  if (!inquiry) {
    notFound();
  }
  return (
    <MyGate>
      <MyInquiryForm inquiry={inquiry} error={query.error} />
    </MyGate>
  );
}
