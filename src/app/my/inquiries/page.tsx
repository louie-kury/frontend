import { Suspense } from 'react';
import { inquiryCategories } from '@/domains/my/domain/catalog';
import { MyGate } from '@/components/molecules/my-gate';
import { MyInquiryList } from '@/components/organisms/my-inquiry-list';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = firstQuery(await searchParams);
  const category = inquiryCategories.includes(query.category as (typeof inquiryCategories)[number])
    ? (query.category as (typeof inquiryCategories)[number])
    : '전체';
  return (
    <MyGate>
      <MyInquiryList notice={query.notice} category={category} />
    </MyGate>
  );
}
