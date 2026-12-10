import { Suspense } from 'react';
import { ReplacedSessionOnce } from '@/components/auth/replaced-session';
import { registeredPetThemes } from '@/components/home/registered-pet';
import { DesktopStage } from '@/components/templates/desktop-stage';
import { HomeScreen } from '@/components/templates/home-screen';
import { loadMyPetsPage } from '@/domains/my/interface/actions';
import { readApiSession } from '@/lib/apiSession';

export default function Home() {
  return (
    <Suspense
      fallback={
        <DesktopStage>
          <div className="h-full bg-[#faf6f2]" />
        </DesktopStage>
      }
    >
      <HomeLoader />
    </Suspense>
  );
}

async function HomeLoader() {
  const session = await readApiSession();
  const loaded = session ? await loadMyPetsPage() : null;
  const pets = session ? registeredPetThemes(loaded?.ok ? loaded.pets : []) : null;
  return (
    <DesktopStage>
      <ReplacedSessionOnce replaced={Boolean(loaded?.replaced)} />
      <HomeScreen pets={pets} petError={loaded && !loaded.ok ? loaded.message : ''} />
    </DesktopStage>
  );
}
