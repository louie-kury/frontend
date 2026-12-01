'use client';

import { useRef, useState } from 'react';
import type { PetId } from '@/components/home/home-data';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { HomeFeed } from '@/components/organisms/home-feed';
import { PetCarousel } from '@/components/organisms/pet-carousel';

export function HomeScreen() {
  const [activePet, setActivePet] = useState<PetId>('choco');
  const [heroOpen, setHeroOpen] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);
  const lastScrollTop = useRef(0);

  function expandHero() {
    lastScrollTop.current = feedRef.current?.scrollTop ?? lastScrollTop.current;
    setHeroOpen(true);
  }

  return (
    <div
      className="relative flex h-full min-h-0 w-full scrollbar-none flex-col overflow-hidden bg-[#faf6f2] text-[#4e3b3d]"
      onWheel={(event) => {
        if (!heroOpen || event.deltaY < 16 || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
          return;
        }
        setHeroOpen(false);
      }}
    >
      <div className="home-column relative">
        <PetCarousel
          activeId={activePet}
          collapsed={!heroOpen}
          onActiveChange={setActivePet}
          onCollapse={() => setHeroOpen(false)}
          onExpand={expandHero}
          onVerticalScroll={(delta) => {
            const feed = feedRef.current;
            if (!feed || delta === 0) {
              return;
            }
            feed.scrollTop += delta;
          }}
        />
        <div
          ref={feedRef}
          className={`home-scroll relative z-0 scrollbar-none ${heroOpen ? 'h-0 min-h-0 shrink-0 overflow-hidden' : 'min-h-0 flex-1'}`}
          style={{ WebkitOverflowScrolling: 'touch' }}
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop;
            if (heroOpen && top > lastScrollTop.current) {
              setHeroOpen(false);
            }
            lastScrollTop.current = top;
          }}
        >
          <HomeFeed />
        </div>
      </div>
      <BottomTabBar />
    </div>
  );
}
