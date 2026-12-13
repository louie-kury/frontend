import { Suspense } from 'react';
import { MySettings } from '@/components/organisms/my-settings';

export default function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <SettingsLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function SettingsLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const query = await searchParams;
  return <MySettings notice={query.notice} />;
}
