'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { TabButton } from '@/components/molecules/tab-button';
import { tabs } from '@/components/home/home-data';

const IDLE_MS = 4000;

const tabHref: Record<(typeof tabs)[number]['id'], string> = {
  home: '/',
  consult: '/consult',
  find: '/find',
  community: '/community',
  my: '/my',
};

export function BottomTabBar({ pathname }: { pathname?: string }) {
  if (pathname) return <TabBar pathname={pathname} />;
  return <LiveTabBar />;
}

function LiveTabBar() {
  return <TabBar pathname={usePathname() || '/'} />;
}

function TabBar({ pathname }: { pathname: string }) {
  const selectedId = pathname.startsWith('/consult')
    ? 'consult'
    : pathname.startsWith('/my')
      ? 'my'
      : pathname.startsWith('/community')
        ? 'community'
        : pathname.startsWith('/find')
          ? 'find'
          : pathname.startsWith('/notices')
            ? undefined
            : 'home';
  const [minimized, setMinimized] = useState(false);
  const minimizedRef = useRef(false);
  const timer = useRef(0);

  useEffect(() => {
    const arm = () => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        minimizedRef.current = true;
        setMinimized(true);
      }, IDLE_MS);
    };
    const wake = () => {
      if (minimizedRef.current) {
        minimizedRef.current = false;
        setMinimized(false);
      }
      arm();
    };
    wake();
    const names = ['pointerdown', 'keydown', 'wheel', 'scroll'] as const;
    for (const name of names) {
      window.addEventListener(name, wake, { passive: true, capture: true });
    }
    return () => {
      window.clearTimeout(timer.current);
      for (const name of names) {
        window.removeEventListener(name, wake, { capture: true });
      }
    };
  }, []);

  return (
    <nav
      aria-label="하단 메뉴"
      className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center px-4"
    >
      <div
        className={`pointer-events-auto overflow-hidden bg-white/95 shadow-[0_12px_28px_rgba(42,36,34,0.2)] backdrop-blur-md transition-[width,height,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          minimized ? 'h-14 w-14 rounded-full' : 'h-[68px] w-full rounded-[28px]'
        }`}
      >
        {minimized ? (
          <button
            type="button"
            aria-label="메뉴 열기"
            className="flex h-full w-full touch-manipulation items-center justify-center text-[#4e3b3d]"
          >
            <MenuGlyph />
          </button>
        ) : (
          <div className="flex h-full items-center px-2">
            {tabs.map((tab) => (
              <TabButton
                key={tab.id}
                label={tab.label}
                icon={tab.icon}
                href={tabHref[tab.id]}
                selected={tab.id === selectedId}
              />
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

function MenuGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path
        d="M4 6.5h14M4 11h14M4 15.5h14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
