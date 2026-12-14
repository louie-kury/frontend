import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPassword } from '@/components/organisms/my-password';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function PasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <PasswordLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function PasswordLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyPassword error={query.error} />
    </MyGate>
  );
}
