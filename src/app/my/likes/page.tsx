import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyLikes } from '@/components/organisms/my-likes';
import { firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function LikesPage({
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
  return (
    <MyGate>
      <MyLikes
        tab={query.tab === 'save' ? 'save' : 'like'}
        kind={query.kind === 'comment' ? 'comment' : 'post'}
      />
    </MyGate>
  );
}
