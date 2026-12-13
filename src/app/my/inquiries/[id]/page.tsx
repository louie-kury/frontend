import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { MyGate } from '@/components/molecules/my-gate';
import { MyInquiryDetail } from '@/components/organisms/my-inquiry-detail';
import { inquiries } from '@/domains/my/domain/catalog';

export default function InquiryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <InquiryDetailLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function InquiryDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const inquiry = inquiries.find((item) => item.id === id);
  if (!inquiry) {
    notFound();
  }
  return (
    <MyGate>
      <MyInquiryDetail inquiry={inquiry} notice={query.notice} />
    </MyGate>
  );
}
