import { Suspense } from 'react';
import { RouteSkeleton } from '@/components/templates/route-skeleton';
import { SignupWizard } from '@/components/templates/signup-wizard';

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ method?: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupContent({ searchParams }: { searchParams: Promise<{ method?: string }> }) {
  const params = await searchParams;
  return <SignupWizard social={params.method === 'social'} />;
}
