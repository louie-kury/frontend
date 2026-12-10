import { Suspense } from 'react';
import { CommunityEdit } from '@/components/organisms/community-edit';
import { CommunityComposerSkeleton } from '@/components/organisms/community-skeletons';
import { loadCommunityDetail } from '@/domains/board/interface/actions';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function CommunityEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<CommunityComposerSkeleton title="커뮤니티 글 수정" />}>
      <EditLoader params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!uuid.test(id)) {
    return <CommunityEdit post={null} error={query.error} />;
  }
  const detail = await loadCommunityDetail(id);
  return (
    <CommunityEdit
      post={detail.ok ? detail.items : null}
      error={detail.ok ? query.error : 'failed'}
    />
  );
}
