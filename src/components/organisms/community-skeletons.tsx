'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import { BoardScreen } from '@/components/templates/board-screen';
import { Skeleton } from '@/components/ui/skeleton';

export function CommunityRouteSkeleton({ pathname }: { pathname?: string }) {
  if (pathname) return <CommunityByPath pathname={pathname} />;
  return (
    <Suspense fallback={<CommunityByPath pathname="/community" />}>
      <LiveCommunitySkeleton />
    </Suspense>
  );
}

function LiveCommunitySkeleton() {
  return <CommunityByPath pathname={usePathname() || '/community'} />;
}

function CommunityByPath({ pathname }: { pathname: string }) {
  if (pathname === '/community/new') return <CommunityComposerSkeleton title="커뮤니티 글쓰기" />;
  if (pathname.endsWith('/edit')) return <CommunityComposerSkeleton title="커뮤니티 글 수정" />;
  if (pathname === '/community/share') return <CommunityShareSkeleton />;
  if (pathname !== '/community' && pathname.startsWith('/community/'))
    return <CommunityDetailSkeleton />;
  return <CommunityListSkeleton />;
}

export function CommunityListSkeleton() {
  return (
    <BoardScreen
      title="커뮤니티"
      tabPath="/community"
      bar={
        <>
          <div className="flex gap-4">
            <Skeleton className="h-6 w-10" />
            <Skeleton className="h-6 w-14" />
            <Skeleton className="h-6 w-12" />
          </div>
          <Skeleton className="h-11 w-full rounded-none" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-[18px] w-16" />
            <Skeleton className="h-[22px] w-24" />
          </div>
        </>
      }
    >
      <FeedStatus label="게시글을 불러오는 중">
        <FeedPostSkeleton />
        <FeedPostSkeleton />
      </FeedStatus>
    </BoardScreen>
  );
}

export function CommunityDetailSkeleton() {
  return (
    <BoardScreen
      title="커뮤니티"
      backHref="/community"
      tabPath="/community"
      footer={
        <div className="flex items-center gap-3 border-t border-[#efe4dc] pt-2">
          <Skeleton className="h-11 min-w-0 flex-1" />
          <Skeleton className="h-6 w-8" />
        </div>
      }
    >
      <FeedStatus label="게시글을 불러오는 중">
        <div className="border-b border-[#efe4dc] pb-4">
          <AuthorSkeleton />
          <Skeleton className="mt-3 aspect-[4/5] w-full rounded-[8px]" />
          <div className="mt-2.5 flex gap-4">
            <Skeleton className="h-[18px] w-14" />
            <Skeleton className="h-[18px] w-12" />
            <Skeleton className="h-[18px] w-8" />
          </div>
          <Skeleton className="mt-1.5 h-[22px] w-4/5" />
          <Skeleton className="mt-1 h-[22px] w-3/5" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-[18px] w-12" />
          <Skeleton className="h-[18px] w-20" />
        </div>
        <CommentSkeleton />
      </FeedStatus>
    </BoardScreen>
  );
}

export function CommunityComposerSkeleton({ title }: { title: string }) {
  return (
    <BoardScreen
      title={title}
      backHref="/community"
      tabPath="/community"
      footer={<Skeleton className="h-[58px] w-full rounded-xl" />}
    >
      <FeedStatus label="작성 화면을 불러오는 중">
        <FieldSkeleton label="w-20" />
        <FieldSkeleton label="w-12" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-[22px] w-12" />
          <div className="overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
            <div className="flex gap-1 border-b border-[#efe4dc] px-2 py-2">
              {['굵게', '기울임', '목록', '번호', '취소', '다시'].map((name) => (
                <Skeleton key={name} className="size-8 rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-40 w-full rounded-none" />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-[22px] w-20" />
          <Skeleton className="h-[76px] w-full rounded-2xl" />
        </div>
      </FeedStatus>
    </BoardScreen>
  );
}

export function CommunityShareSkeleton() {
  return (
    <BoardScreen
      title="상담 공유"
      backHref="/community"
      tabPath="/community"
      footer={<Skeleton className="h-14 w-full rounded-2xl" />}
    >
      <FeedStatus label="상담 공유 화면을 불러오는 중">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
      </FeedStatus>
    </BoardScreen>
  );
}

function FeedPostSkeleton() {
  return (
    <div className="border-b border-[#efe4dc] py-4">
      <AuthorSkeleton />
      <Skeleton className="mt-3 aspect-[4/5] w-full rounded-[8px]" />
      <div className="mt-2.5 flex gap-4">
        <Skeleton className="h-[18px] w-14" />
        <Skeleton className="h-[18px] w-12" />
      </div>
      <Skeleton className="mt-1.5 h-[22px] w-4/5" />
      <Skeleton className="mt-1 h-[22px] w-2/3" />
    </div>
  );
}

function AuthorSkeleton() {
  return (
    <div className="flex items-center gap-2.5">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-[22px] w-24" />
        <Skeleton className="h-[18px] w-36" />
      </div>
    </div>
  );
}

function CommentSkeleton() {
  return (
    <div className="flex gap-2.5 border-b border-[#efe4dc] py-3">
      <Skeleton className="size-8 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-[22px] w-4/5" />
        <Skeleton className="h-[18px] w-28" />
      </div>
    </div>
  );
}

function FieldSkeleton({ label = 'w-16' }: { label?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <Skeleton className={`h-[22px] ${label}`} />
      <Skeleton className="h-14 w-full rounded-2xl" />
    </div>
  );
}

function FeedStatus({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        {label}
      </p>
      {children}
    </div>
  );
}
