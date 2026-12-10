import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyPassword } from '@/components/organisms/my-password';

export default function PasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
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
