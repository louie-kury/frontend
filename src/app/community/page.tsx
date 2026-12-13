import { Suspense } from 'react';
import { CommunityList } from '@/components/organisms/community-list';
import { CommunityListSkeleton } from '@/components/organisms/community-skeletons';
import { toBoardPost } from '@/domains/board/domain/feed';
import { loadCommunityPage } from '@/domains/board/interface/actions';

export default function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; q?: string }>;
}) {
  return (
    <Suspense fallback={<CommunityListSkeleton />}>
      <CommunityLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function CommunityLoader({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; q?: string }>;
}) {
  const query = await searchParams;
  const feed = await loadCommunityPage(query.q?.trim(), 0);
  return (
    <CommunityList
      key={JSON.stringify([
        query.q?.trim(),
        feed.ok && feed.total,
        feed.ok && feed.items.map((item) => item.id),
      ])}
      initialNextPage={feed.ok ? feed.nextPage : null}
      total={feed.ok ? feed.total : undefined}
      notice={query.notice}
      keyword={query.q?.trim() ?? ''}
      posts={feed.ok ? feed.items.map(toBoardPost) : []}
      error={feed.ok ? '' : feed.message}
    />
  );
}
