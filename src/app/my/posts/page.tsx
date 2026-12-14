import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPosts } from '@/components/organisms/my-posts';
import { loadMyPostsPage } from '@/domains/board/interface/actions';
import type { MyPost } from '@/domains/my/domain/catalog';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function PostsPage({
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
  const mine = await loadMyPostsPage();
  const posts: MyPost[] = mine.ok
    ? mine.items.map((post) => ({
        id: post.id,
        kind: post.category || '게시글',
        title: post.title,
        author: post.authorName,
        at: post.at,
        likes: String(post.likes),
      }))
    : [];
  return (
    <MyGate>
      <MyPosts
        tab={query.tab === 'comment' ? 'comment' : 'post'}
        filter={query.filter === 'draft' ? 'draft' : 'all'}
        posts={posts}
        error={mine.ok ? '' : mine.message}
      />
    </MyGate>
  );
}
