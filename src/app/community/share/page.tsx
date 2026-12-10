import { Suspense } from 'react';
import { CommunityShare } from '@/components/organisms/community-share';
import { CommunityShareSkeleton } from '@/components/organisms/community-skeletons';

export default function CommunitySharePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; symptom?: string; method?: string; date?: string }>;
}) {
  return (
    <Suspense fallback={<CommunityShareSkeleton />}>
      <ShareLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ShareLoader({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; symptom?: string; method?: string; date?: string }>;
}) {
  const query = await searchParams;
  return (
    <CommunityShare
      error={query.error}
      symptom={query.symptom ?? ''}
      method={query.method ?? ''}
      date={query.date ?? ''}
    />
  );
}
