'use client';

import { useRef, useState } from 'react';
import Link from '@/components/ui/app-link';
import type { PetTheme } from '@/components/home/home-data';
import { petRegisterHref } from '@/domains/my/domain/petReturn';
import { CollapseOnScroll } from '@/components/atoms/collapse-on-scroll';
import { CollapseOnWheel } from '@/components/atoms/collapse-on-wheel';
import { HomeColumn } from '@/components/atoms/home-column';
import { BrandHeader } from '@/components/organisms/brand-header';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { HomeFeed } from '@/components/organisms/home-feed';
import type { HomeFeed as HomeFeedData } from '@/domains/home/domain/feed';
import { PetCarousel } from '@/components/organisms/pet-carousel';

export function HomeScreen({
  pets,
  feed,
  notice = '',
}: {
  pets: PetTheme[] | null;
  feed: HomeFeedData;
  notice?: string;
}) {
  const own = pets ?? [];
  const [activePet, setActivePet] = useState(own[0]?.id ?? 'choco');
  // 등록된 아이가 없으면 상단은 등록 안내만 두고, 아래 홈 기능은 바로 쓸 수 있게 연다.
  const [heroOpen, setHeroOpen] = useState(own.length > 0);
  const feedRef = useRef<HTMLDivElement>(null);

  return (
    <CollapseOnWheel
      enabled={heroOpen}
      onCollapse={() => setHeroOpen(false)}
      className="relative flex h-full min-h-0 w-full scrollbar-none flex-col overflow-hidden bg-[#faf6f2] text-[#4e3b3d]"
    >
      <HomeColumn>
        {pets && own.length === 0 ? (
          <EmptyRegisteredPets />
        ) : (
          <PetCarousel
            items={pets ?? undefined}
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
        )}
        <CollapseOnScroll
          ref={feedRef}
          enabled={heroOpen}
          onCollapse={() => setHeroOpen(false)}
          className={`home-scroll relative z-0 scrollbar-none ${heroOpen ? 'h-0 min-h-0 shrink-0 overflow-hidden' : 'min-h-0 flex-1'}`}
        >
          <HomeFeed feed={feed} notice={notice} />
        </CollapseOnScroll>
      </HomeColumn>
      <BottomTabBar />
    </CollapseOnWheel>
  );
}

function EmptyRegisteredPets() {
  return (
    <section className="relative z-10 w-full overflow-hidden rounded-b-[28px] bg-[#bc9b96] shadow-[0_12px_28px_-10px_rgba(42,36,34,0.38)]">
      <div className="flex flex-col gap-4 px-6 pt-4 pb-6">
        <BrandHeader />
        <h1 className="text-[28px] leading-10 font-bold text-white">
          등록된 반려동물이
          <br />
          없습니다.
        </h1>
        <p className="text-sm leading-[1.45] text-white">반려동물을 등록해 주세요.</p>
        <Link
          href={petRegisterHref('/')}
          className="flex h-11 w-fit items-center rounded-xl bg-white/25 px-4 text-sm font-bold text-white"
        >
          반려동물 등록
        </Link>
      </div>
    </section>
  );
}
