'use client';

import { useRef, useState } from 'react';
import type { PetId } from '@/components/home/home-data';
import { CollapseOnScroll } from '@/components/atoms/collapse-on-scroll';
import { CollapseOnWheel } from '@/components/atoms/collapse-on-wheel';
import { HomeColumn } from '@/components/atoms/home-column';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { HomeFeed } from '@/components/organisms/home-feed';
import { PetCarousel } from '@/components/organisms/pet-carousel';

export function HomeScreen() {
  const [activePet, setActivePet] = useState<PetId>('choco');
  const [heroOpen, setHeroOpen] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);

  return (
    <CollapseOnWheel
      enabled={heroOpen}
      onCollapse={() => setHeroOpen(false)}
      className="relative flex h-full min-h-0 w-full scrollbar-none flex-col overflow-hidden bg-[#faf6f2] text-[#4e3b3d]"
    >
      <HomeColumn>
        <PetCarousel
          activeId={activePet}
          collapsed={!heroOpen}
          onActiveChange={setActivePet}
          onCollapse={() => setHeroOpen(false)}
          onExpand={() => setHeroOpen(true)}
          onVerticalScroll={(delta) => {
            const feed = feedRef.current;
            if (!feed || delta === 0) {
              return;
            }
            feed.scrollTop += delta;
          }}
        />
        <CollapseOnScroll
          ref={feedRef}
          enabled={heroOpen}
          onCollapse={() => setHeroOpen(false)}
          className={`home-scroll relative z-0 scrollbar-none ${heroOpen ? 'h-0 min-h-0 shrink-0 overflow-hidden' : 'min-h-0 flex-1'}`}
        >
          <HomeFeed />
        </CollapseOnScroll>
      </HomeColumn>
      <BottomTabBar />
    </CollapseOnWheel>
  );
}
