import { Suspense } from 'react';
import { MySettings } from '@/components/organisms/my-settings';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <SettingsLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function SettingsLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const query = await searchParams;
  return <MySettings notice={query.notice} />;
}
