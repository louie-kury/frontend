import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyWithdraw } from '@/components/organisms/my-withdraw';

export default function WithdrawPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <WithdrawLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function WithdrawLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return (
    <MyGate>
      <MyWithdraw error={query.error} />
    </MyGate>
  );
}
