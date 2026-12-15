import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { registeredPetThemes } from '@/components/home/registered-pet';
import { DesktopStage } from '@/components/templates/desktop-stage';
import { RouteSkeleton } from '@/components/templates/route-skeleton';
import { HomeScreen } from '@/components/templates/home-screen';
import { loadHomeFeed } from '@/domains/home/infrastructure/spring/homeFeed';
import { loadMyPetsPage } from '@/domains/my/interface/actions';
import { readApiSession } from '@/lib/apiSession';

export default function Home({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  return (
    <Suspense
      fallback={
        <DesktopStage>
          <RouteSkeleton />
        </DesktopStage>
      }
    >
      <HomeLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const [session, query, feed] = await Promise.all([
    readApiSession(),
    searchParams,
    loadHomeFeed(),
  ]);
  const loaded = session ? await loadMyPetsPage() : null;
  const pets = session ? registeredPetThemes(loaded?.ok ? loaded.pets : []) : null;
  return (
    <DesktopStage>
      <ReplacedSessionOnce replaced={Boolean(loaded?.replaced)} />
      <HomeScreen
        pets={pets}
        feed={feed}
        notice={query.notice === 'shared' ? '상담을 홈에 공유했습니다.' : ''}
      />
    </DesktopStage>
  );
}
