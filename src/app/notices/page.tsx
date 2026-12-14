import { Suspense } from 'react';
import { NoticeList } from '@/components/organisms/notice-list';
import { loadNoticePage } from '@/domains/board/interface/actions';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function NoticesPage({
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
