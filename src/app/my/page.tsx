import { Suspense } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { MyGate } from '@/components/molecules/my-gate';
import { LogoutButton } from '@/components/organisms/logout-button';
import { MyHome } from '@/components/organisms/my-home';
import { loadMyPetsPage, loadMyProfilePage } from '@/domains/my/interface/actions';
import { readCurrentUser } from '@/lib/currentUser';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function MyPage() {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader />
    </Suspense>
  );
}

async function Loader() {
  const user = await currentName();
  const profile = user ? await loadMyProfilePage() : null;
  const pets = user ? await loadMyPetsPage() : null;
  return (
    <MyGate>
      <ReplacedSessionOnce replaced={Boolean(pets?.replaced)} />
      <MyHome
        name={user ?? undefined}
        logout={user ? <LogoutButton /> : null}
        nickname={profile?.profile?.nickname ?? ''}
        profileImageUrl={profile?.profile?.profileImageUrl}
        pets={pets?.pets ?? []}
        petError={pets && !pets.ok ? pets.message : ''}
      />
    </MyGate>
  );
}

async function currentName() {
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return null;
  }
  try {
    return (await readCurrentUser())?.name ?? null;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
