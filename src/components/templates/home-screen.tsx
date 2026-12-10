'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import type { PetTheme } from '@/components/home/home-data';
import { CollapseOnScroll } from '@/components/atoms/collapse-on-scroll';
import { CollapseOnWheel } from '@/components/atoms/collapse-on-wheel';
import { HomeColumn } from '@/components/atoms/home-column';
import { BrandHeader } from '@/components/organisms/brand-header';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { HomeFeed } from '@/components/organisms/home-feed';
import { PetCarousel } from '@/components/organisms/pet-carousel';

export function HomeScreen({
  pets,
  petError = '',
}: {
  pets: PetTheme[] | null;
  petError?: string;
}) {
  const own = pets ?? [];
  const [activePet, setActivePet] = useState(own[0]?.id ?? 'choco');
  const [heroOpen, setHeroOpen] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);

  return (
    <CollapseOnWheel
      enabled={heroOpen}
      onCollapse={() => setHeroOpen(false)}
      className="relative flex h-full min-h-0 w-full scrollbar-none flex-col overflow-hidden bg-[#faf6f2] text-[#4e3b3d]"
    >
      <HomeColumn>
        {pets && own.length === 0 ? (
          <EmptyRegisteredPets message={petError} />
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
          <HomeFeed />
        </CollapseOnScroll>
      </HomeColumn>
      <BottomTabBar />
    </CollapseOnWheel>
  );
}

function EmptyRegisteredPets({ message }: { message: string }) {
  return (
    <section className="relative z-10 w-full overflow-hidden rounded-b-[28px] bg-[#bc9b96] shadow-[0_12px_28px_-10px_rgba(42,36,34,0.38)]">
      <div className="flex flex-col gap-4 px-6 pt-4 pb-6">
        <BrandHeader />
        <h1 className="text-[28px] leading-10 font-bold text-white">
          {message ? (
            <>
              반려동물을
              <br />
              불러오지 못했어요
            </>
          ) : (
            <>
              등록된 반려동물이
              <br />
              아직 없어요
            </>
          )}
        </h1>
        <p className="text-sm leading-[1.45] text-white">
          {message || '이름과 사진을 등록하면 메인에서 바로 볼 수 있어요.'}
        </p>
        <Link
          href="/my/pets/new"
          className="flex h-11 w-fit items-center rounded-xl bg-white/25 px-4 text-sm font-bold text-white"
        >
          반려동물 등록
        </Link>
      </div>
    </section>
  );
}
