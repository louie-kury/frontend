'use client';

import { Suspense, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { CommunityRouteSkeleton } from '@/components/organisms/community-skeletons';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { DesktopStage } from '@/components/templates/desktop-stage';
import { Skeleton } from '@/components/ui/skeleton';

export function AppLoading({ pathname }: { pathname?: string }) {
  return (
    <DesktopStage>
      <RouteSkeleton pathname={pathname} />
    </DesktopStage>
  );
}

export function RouteSkeleton({ pathname }: { pathname?: string }) {
  if (pathname) return <SkeletonView pathname={pathname} />;
  return (
    <Suspense fallback={<SkeletonView pathname="/" />}>
      <LiveRouteSkeleton />
    </Suspense>
  );
}

function LiveRouteSkeleton() {
  return <SkeletonView pathname={usePathname() || '/'} />;
}

function SkeletonView({ pathname }: { pathname: string }) {
  if (pathname.startsWith('/community')) return <CommunityRouteSkeleton pathname={pathname} />;
  if (pathname.startsWith('/auth/continue')) return <ContinueSkeleton />;
  if (pathname === '/find-id' || pathname.startsWith('/find-password')) {
    return <AuthFormSkeleton label="계정 찾기 화면을 불러오는 중입니다." />;
  }
  if (pathname === '/signup') return <AuthFormSkeleton label="가입 화면을 불러오는 중입니다." />;
  if (pathname === '/login' || pathname.startsWith('/auth')) {
    return <AuthFormSkeleton />;
  }
  if (pathname === '/') return <HomeSkeleton />;
  if (pathname.startsWith('/consult')) return <ConsultSkeleton />;
  if (pathname.startsWith('/find')) return <FindSkeleton />;
  if (pathname.startsWith('/notices')) return <NoticeSkeleton />;
  if (pathname.startsWith('/my')) return <MySkeleton pathname={pathname} />;
  return <HomeSkeleton />;
}

function HomeSkeleton() {
  return (
    <ScreenStatus label="홈 화면을 불러오는 중입니다.">
      <div className="px-6 pt-5">
        <Skeleton className="h-8 w-36 rounded-lg" />
      </div>
      <div className="mx-5 mt-4 rounded-[28px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
        <Skeleton className="h-44 w-full rounded-[22px]" />
      </div>
      <div className="mt-4 flex flex-col gap-3 px-5">
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <BottomTabBar pathname="/" />
    </ScreenStatus>
  );
}

function MySkeleton({ pathname }: { pathname: string }) {
  const detail = pathname !== '/my';
  return (
    <ScreenStatus label="내 정보를 불러오는 중입니다.">
      <ScreenHeader />
      <div className="flex flex-col gap-4 px-5 pt-3">
        {detail ? (
          <>
            <CardSkeleton lines={3} />
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : (
          <>
            <CardSkeleton lines={2} />
            <CardSkeleton />
            <CardSkeleton lines={3} />
          </>
        )}
      </div>
      <BottomTabBar pathname={pathname} />
    </ScreenStatus>
  );
}

function FindSkeleton() {
  return (
    <ScreenStatus label="병원과 수의사를 불러오는 중입니다.">
      <ScreenHeader />
      <div className="flex flex-col gap-3 px-5 pt-2">
        <Skeleton className="h-11 rounded-xl" />
        <div className="rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <BottomTabBar pathname="/find" />
    </ScreenStatus>
  );
}

function ConsultSkeleton() {
  return (
    <ScreenStatus label="상담 화면을 불러오는 중입니다.">
      <ScreenHeader />
      <div className="flex flex-col gap-3 px-5 pt-2">
        <div className="rounded-[28px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <Skeleton className="h-36 w-full rounded-[22px]" />
        </div>
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <BottomTabBar pathname="/consult" />
    </ScreenStatus>
  );
}

function NoticeSkeleton() {
  return (
    <ScreenStatus label="공지를 불러오는 중입니다.">
      <ScreenHeader />
      <div className="flex flex-col gap-3 px-5 pt-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <BottomTabBar pathname="/notices" />
    </ScreenStatus>
  );
}

function ContinueSkeleton() {
  return (
    <ScreenStatus label="이동하고 있습니다.">
      <div className="flex flex-1 items-center px-6">
        <div className="w-full">
          <CardSkeleton lines={2} />
        </div>
      </div>
    </ScreenStatus>
  );
}

function AuthFormSkeleton({ label = '로그인 화면을 불러오는 중입니다.' }: { label?: string }) {
  return (
    <ScreenStatus label={label}>
      <div className="flex flex-1 flex-col justify-center gap-3 px-6">
        <Skeleton className="mb-2 h-8 w-28 rounded-lg" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="h-14 rounded-xl" />
        <Skeleton className="mt-2 h-14 rounded-xl" />
      </div>
    </ScreenStatus>
  );
}

function ScreenStatus({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex h-full min-h-0 flex-col bg-[#faf6f2] text-[#4e3b3d]"
    >
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

function CardSkeleton({ lines = 2 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2 rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={`h-4 ${index === lines - 1 ? 'w-2/3' : 'w-full'}`} />
      ))}
    </div>
  );
}

function ScreenHeader() {
  return (
    <div className="grid h-14 shrink-0 grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center px-4">
      <Skeleton className="mx-auto size-6 rounded-full" />
      <Skeleton className="mx-auto h-5 w-24 rounded-md" />
      <Skeleton className="mx-auto size-8 rounded-full" />
    </div>
  );
}
