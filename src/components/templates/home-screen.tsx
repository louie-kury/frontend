'use client';

import { useRef, useState } from 'react';
import { EmergencyNotice } from '@/components/molecules/emergency-notice';
import type { PetId } from '@/components/home/home-data';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { HomeFeed } from '@/components/organisms/home-feed';
import { PetCarousel } from '@/components/organisms/pet-carousel';

export function HomeScreen() {
  const [activePet, setActivePet] = useState<PetId>('choco');
  const [heroOpen, setHeroOpen] = useState(true);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const lastScrollTop = useRef(0);

  return (
    <div
      className="flex h-dvh max-h-full min-h-0 w-full scrollbar-none flex-col overflow-hidden bg-[#faf6f2] text-[#4e3b3d]"
      onWheel={(event) => {
        if (!heroOpen || event.deltaY < 16 || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
          return;
        }
        setHeroOpen(false);
      }}
    >
      <PetCarousel
        activeId={activePet}
        collapsed={!heroOpen}
        onActiveChange={setActivePet}
        onCollapse={() => setHeroOpen(false)}
        onExpand={() => setHeroOpen(true)}
      />
      <div className="relative min-h-0 flex-1">
        <div
          className="h-full scrollbar-none overflow-y-auto"
          onScroll={(event) => {
            const top = event.currentTarget.scrollTop;
            if (heroOpen && top > lastScrollTop.current + 8) {
              setHeroOpen(false);
            }
            lastScrollTop.current = top;
          }}
        >
          <HomeFeed />
        </div>
        {noticeOpen ? <EmergencyNotice onClose={() => setNoticeOpen(false)} /> : null}
      </div>
      <BottomTabBar />
    </div>
  );
}
