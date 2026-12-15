import { Suspense, type ReactNode } from 'react';
import { PetRegisteredToast } from '@/components/molecules/pet-registered-toast';
import { ServiceIntro } from '@/components/organisms/service-intro';

export function DesktopStage({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-full min-h-0 w-full overflow-hidden bg-[#faf6f2] lg:items-center lg:justify-center lg:bg-[#f6d1ab]">
      <div className="desktop-stage relative h-full min-h-0 w-full lg:max-h-[846px] lg:w-[962px] lg:shrink-0">
        <ServiceIntro />
        <div className="relative z-10 h-full min-h-0 w-full scrollbar-none overflow-hidden lg:absolute lg:inset-y-0 lg:left-[550px] lg:w-[412px] lg:min-w-[412px] lg:rounded-[46px] lg:bg-[#111] lg:p-[11px] lg:shadow-[0_18px_40px_rgba(73,56,47,0.18)]">
          <div
            id="app-screen"
            className="relative h-full min-h-0 w-full scrollbar-none overflow-hidden bg-[#faf6f2] lg:rounded-[36px]"
          >
            {children}
            <Suspense fallback={null}>
              <PetRegisteredToast />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
