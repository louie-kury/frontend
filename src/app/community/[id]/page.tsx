import { Suspense } from 'react';
import { CommunityDetail } from '@/components/organisms/community-detail';
import { CommunityDetailSkeleton } from '@/components/organisms/community-skeletons';
import { loadCommunityDetail, loadCommunityPage } from '@/domains/board/interface/actions';
import { loadCommunityComments } from '@/domains/board/interface/commentActions';
import { toBoardPost } from '@/domains/board/domain/feed';
import { parseConsultShare } from '@/domains/board/domain/share';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CommunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    notice?: string;
    symptom?: string;
    method?: string;
    date?: string;
    note?: string;
  }>;
}) {
  return (
    <Suspense fallback={<CommunityDetailSkeleton />}>
      <DetailLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function DetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    notice?: string;
    symptom?: string;
    method?: string;
    date?: string;
    note?: string;
  }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (id === 'shared') {
    return <CommunityDetail id={id} notice={query.notice} shared={parseConsultShare(query)} />;
  }
  if (!uuid.test(id)) {
    return <CommunityDetail id={id} notice={query.notice} remote={null} />;
  }
  const [detail, feed, comments] = await Promise.all([
    loadCommunityDetail(id),
    loadCommunityPage(),
    loadCommunityComments(id),
  ]);
  const remote = detail.ok ? detail.items : null;
  const authorPosts =
    detail.ok && remote && feed.ok
      ? feed.items
          .filter((item) => item.authorId && item.authorId === remote.authorId)
          .map(toBoardPost)
      : [];
  return (
    <CommunityDetail
      key={id}
      id={id}
      notice={query.notice}
      remote={remote}
      authorPosts={authorPosts}
      initialComments={comments}
      error={detail.ok ? '' : detail.message}
    />
  );
}
