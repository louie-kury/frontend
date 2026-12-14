import { Suspense } from 'react';
import { NoticeDetail } from '@/components/organisms/notice-detail';
import { loadNoticeDetail } from '@/domains/board/interface/actions';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function NoticeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <NoticeLoader params={params} />
    </Suspense>
  );
}

async function NoticeLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuid.test(id)) return <NoticeDetail id={id} />;
  const notice = await loadNoticeDetail(id);
  return <NoticeDetail id={id} notice={notice.ok ? notice.items : null} />;
}
