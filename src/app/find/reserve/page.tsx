import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { VisitReserve } from '@/components/organisms/visit-reserve';
import { loadMyPetsPage } from '@/domains/my/interface/actions';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{ hospital?: string; vet?: string; error?: string }>;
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
  searchParams: Promise<{ hospital?: string; vet?: string; error?: string }>;
}) {
  const [query, loaded] = await Promise.all([searchParams, loadMyPetsPage()]);
  return (
    <>
      <ReplacedSessionOnce replaced={loaded.replaced} />
      <VisitReserve
        hospitalId={query.hospital}
        vetId={query.vet}
        error={query.error}
        pets={loaded.pets}
        signedOut={loaded.signedOut}
        petMessage={loaded.ok ? '' : loaded.message}
      />
    </>
  );
}
