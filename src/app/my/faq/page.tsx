import { Suspense } from 'react';
import { inquiryCategories } from '@/domains/my/domain/catalog';
import { MyFaq } from '@/components/organisms/my-faq';
import { firstQuery } from '@/lib/query';

export default function FaqPage({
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
  const query = firstQuery(await searchParams);
  const category = inquiryCategories.includes(query.category as (typeof inquiryCategories)[number])
    ? (query.category as (typeof inquiryCategories)[number])
    : '전체';
  return <MyFaq keyword={query.q?.trim() ?? ''} category={category} />;
}
