import { Suspense } from 'react';
import { CommunityComposerSkeleton } from '@/components/organisms/community-skeletons';
import { CommunityWrite } from '@/components/organisms/community-write';
import { loadWriteCategories } from '@/domains/board/interface/actions';

export default function CommunityWritePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<CommunityComposerSkeleton title="커뮤니티 글쓰기" />}>
      <WriteLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function WriteLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [query, categories] = await Promise.all([searchParams, loadWriteCategories()]);
  return (
    <CommunityWrite
      error={query.error}
      categories={categories.ok ? categories.items : []}
      categoryError={categories.ok ? '' : categories.message}
    />
  );
}
