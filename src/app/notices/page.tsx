import { Suspense } from 'react';
import { NoticeList } from '@/components/organisms/notice-list';
import { loadNoticePage } from '@/domains/board/interface/actions';
import { firstQuery } from '@/lib/query';

export default function NoticesPage({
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
  const keyword = query.q?.trim() ?? '';
  const notices = await loadNoticePage(keyword);
  return (
    <NoticeList
      kind={query.kind === 'hospital' ? 'hospital' : 'service'}
      keyword={keyword}
      serviceNotices={notices.ok ? notices.items : []}
      serviceError={notices.ok ? '' : notices.message}
    />
  );
}
