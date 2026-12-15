'use client';

import { useCallback, useEffect, useRef, useMemo, useState, useTransition } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import { communityFeedPlaceholder, type BoardPost } from '@/domains/board/domain/catalog';
import { communityFeedImage, toBoardPost } from '@/domains/board/domain/feed';
import { deleteCommunityPost, loadCommunityPage } from '@/domains/board/interface/actions';
import {
  isReportId,
  type ReportSubmission,
  type ReportTarget,
} from '@/domains/moderation/domain/report';
import { loadReportReasons } from '@/domains/moderation/interface/actions';
import { BoardAuthorCard } from '@/components/molecules/board-author-card';
import { CommunityReportDrawer } from '@/components/molecules/community-report-drawer';
import { CommunityPostLike } from '@/components/molecules/community-post-like';
import { toggleBoardLike, useBoardLikes } from '@/components/molecules/board-likes';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ProfileMark } from '@/components/atoms/profile-mark';
import { useAuth } from '@/components/providers/AuthProvider';
import { BoardScreen } from '@/components/templates/board-screen';
import { Text, textClass } from '@/components/ui/type';

const notices: Record<string, string> = {
  saved: '글을 등록했습니다.',
  shared: '상담 기록을 커뮤니티에 올렸습니다.',
};

export function CommunityList({
  notice,
  keyword = '',
  posts: initialPosts,
  initialNextPage = null,
  total,
  error = '',
}: {
  notice?: string;
  keyword?: string;
  posts: BoardPost[];
  initialNextPage?: number | null;
  total?: number;
  error?: string;
}) {
  const router = useRouter();
  const { hasApiSession } = useAuth();
  const [, startTransition] = useTransition();
  const likes = useBoardLikes();
  const [category, setCategory] = useState('전체');
  const [authorId, setAuthorId] = useState<string | null>(null);
  const [postsOpen, setPostsOpen] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const [actionError, setActionError] = useState('');
  const [report, setReport] = useState<{
    target: ReportTarget;
    reasons: ReturnType<typeof loadReportReasons> | null;
  } | null>(null);
  const reportRequests = useRef(new Map<string, string>());
  const [extra, setExtra] = useState<BoardPost[]>([]);
  const [nextPage, setNextPage] = useState(initialNextPage);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const sentinel = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const posts = useMemo(() => {
    const seen = new Set(initialPosts.map((post) => post.id));
    return [
      ...initialPosts,
      ...extra.filter((post) => {
        if (seen.has(post.id)) return false;
        seen.add(post.id);
        return true;
      }),
    ];
  }, [initialPosts, extra]);

  const loadMore = useCallback(async () => {
    if (pending.current || nextPage === null) return;
    pending.current = true;
    setStatus('loading');
    try {
      const result = await loadCommunityPage(keyword, nextPage);
      if (!result.ok) throw new Error(result.message);
      const batch = result.items.map(toBoardPost);
      setExtra((previous) => [...previous, ...batch]);
      setNextPage(result.nextPage ?? null);
      setStatus('idle');
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  }, [keyword, nextPage]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || status !== 'idle' || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadMore();
      },
      { root: target.parentElement, rootMargin: '0px 0px 300px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [loadMore, status]);

  const categories = useMemo(
    () => [
      '전체',
      ...posts
        .map((post) => post.category)
        .filter((name, index, list) => name && list.indexOf(name) === index),
    ],
    [posts],
  );

  const items = useMemo(() => {
    return posts.filter((post) => {
      if (removed.includes(post.id)) return false;
      if (category !== '전체' && post.category !== category) return false;
      return true;
    });
  }, [category, posts, removed]);

  const author = posts.find((post) => post.authorId === authorId);
  const authorPosts = author ? posts.filter((post) => post.authorId === author.authorId) : [];
  const menuPost = posts.find((post) => post.id === menuId);
  const authorMemberUuid = author?.authorMemberUuid ?? '';
  const canReportAuthor = Boolean(author && !author.mine && isReportId(authorMemberUuid));

  function openReport(target: ReportTarget) {
    setMenuId(null);
    setAuthorId(null);
    setPostsOpen(false);
    setReport({
      target,
      reasons: hasApiSession ? loadReportReasons(target.targetType) : null,
    });
  }

  function reportRequestId(input: ReportSubmission) {
    const submission = JSON.stringify(input);
    const requestId = reportRequests.current.get(submission) ?? newReportRequestId();
    reportRequests.current.set(submission, requestId);
    return requestId;
  }

  return (
    <BoardScreen
      title="커뮤니티"
      notice={notice ? notices[notice] : undefined}
      bar={
        <>
          <div className="-mx-5 flex scrollbar-none gap-4 overflow-x-auto px-5">
            {categories.map((item) => {
              const selected = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCategory(item)}
                  className={`shrink-0 border-b py-2 whitespace-nowrap ${textClass({ size: 'body', tone: selected ? 'ink' : 'muted', weight: selected ? 'medium' : 'regular' })} ${selected ? 'border-[#4e3b3d]' : 'border-transparent'}`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <form action="/community" className="flex items-center gap-2 border-b border-[#e6d8d2]">
            <input
              name="q"
              defaultValue={keyword}
              placeholder="내용, 작성자를 검색하세요."
              aria-label="내용, 작성자를 검색하세요."
              className="h-11 min-w-0 flex-1 bg-transparent text-[16px] leading-6 text-[#4e3b3d] outline-none placeholder:text-[#8d7266]"
            />
            <button
              type="submit"
              aria-label="검색"
              className="flex size-10 shrink-0 items-center justify-center"
            >
              <ConsultIcon name="icon-search.svg" alt="" />
            </button>
          </form>
          <div className="flex items-center justify-between gap-3">
            <Text size="caption" tone="muted">
              {category === '전체' && total !== undefined
                ? Math.max(0, total - removed.length)
                : items.length}
              개의 글
            </Text>
            <span className="flex items-center gap-3">
              <Link
                href="/community/share"
                className={textClass({ size: 'caption', tone: 'muted' })}
              >
                상담 공유
              </Link>
              <Link href="/community/new" className={textClass({ size: 'body', weight: 'medium' })}>
                글쓰기
              </Link>
            </span>
          </div>
        </>
      }
    >
      {actionError ? (
        <Text tone="muted" className="py-2 text-center">
          {actionError}
        </Text>
      ) : null}
      {error ? (
        <Text tone="muted" className="py-8 text-center">
          {error}
        </Text>
      ) : items.length === 0 ? (
        <Text tone="muted" className="py-8 text-center">
          검색된 글이 없습니다.
        </Text>
      ) : (
        <div>
          {items.map((post) => {
            const name = post.authorName || '알 수 없는 사용자';
            const cover = post.images?.map((src) => src.trim()).find(Boolean) ?? '';
            const pet = post.petImage?.trim() ?? '';
            const photo = communityFeedImage(post);
            const badge = cover && pet ? pet : '';
            const openAuthor = () => {
              setPostsOpen(false);
              setAuthorId(post.authorId);
            };
            const when = `${post.at}${post.edited ? ' · 수정됨' : ''}`;
            return (
              <article key={post.id} className="border-b border-[#efe4dc] py-4">
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    aria-label={`${name} 프로필`}
                    onClick={openAuthor}
                    className="relative shrink-0"
                  >
                    <ProfileMark src={post.profileImage} name={name} size={40} />
                    {badge ? (
                      <span className="absolute -right-1 -bottom-0.5 rounded-full ring-2 ring-[#faf6f2]">
                        <ProfileMark src={badge} name="반려동물" size={18} />
                      </span>
                    ) : null}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={openAuthor}
                        className="min-w-0 flex-1 truncate text-left text-sm leading-[22px] font-medium text-[#4e3b3d]"
                      >
                        {name}
                      </button>
                      {post.mine || isReportId(post.id) ? (
                        <button
                          type="button"
                          aria-label="더보기"
                          onClick={() => setMenuId(post.id)}
                          className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#8d7266]"
                        >
                          <MoreHorizontal size={20} aria-hidden />
                        </button>
                      ) : null}
                    </div>
                    <p className="truncate text-xs leading-[18px] text-[#8d7266]">
                      {post.category ? `${post.category} · ${when}` : when}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/community/${post.id}`}
                  aria-label={post.title || '게시글'}
                  className="mt-3 block"
                >
                  <FeedPhoto src={photo} />
                </Link>
                <div className="mt-2.5 flex items-center gap-4">
                  <CommunityPostLike
                    key={String(post.likedByMe)}
                    postId={post.id}
                    count={post.likes}
                    likedByMe={post.likedByMe ?? null}
                  />
                  <Link
                    href={`/community/${post.id}`}
                    className={textClass({ size: 'caption', tone: 'muted' })}
                  >
                    댓글 {post.comments}
                  </Link>
                </div>
                <Link
                  href={`/community/${post.id}`}
                  className="mt-1.5 line-clamp-2 text-sm leading-[22px] text-[#4e3b3d]"
                >
                  <span className="font-medium">{name}</span>
                  {post.title ? <span className="font-normal"> {post.title}</span> : null}
                </Link>
              </article>
            );
          })}
        </div>
      )}
      {nextPage !== null && (
        <button
          ref={sentinel}
          type="button"
          onClick={loadMore}
          disabled={status === 'loading'}
          className="w-full shrink-0 py-4 text-sm text-[#76555d]"
          aria-live="polite"
        >
          {status === 'loading'
            ? '불러오는 중…'
            : status === 'error'
              ? '불러오지 못했습니다. 다시 시도'
              : '더 보기'}
        </button>
      )}
      <BottomDrawer
        open={Boolean(author) && !postsOpen}
        title="프로필 보기"
        onClose={() => setAuthorId(null)}
      >
        {author ? (
          <BoardAuthorCard
            author={{ name: author.authorName ?? '' }}
            posts={authorPosts.map((post) => ({
              id: post.id,
              category: post.category,
              body: post.title || post.body,
              at: post.at,
            }))}
            liked={Boolean(likes[`profile:${author.authorId}`])}
            onLike={() => toggleBoardLike(`profile:${author.authorId}`)}
            onPosts={() => setPostsOpen(true)}
            onReport={
              canReportAuthor
                ? () =>
                    openReport({
                      targetType: 'MEMBER',
                      targetId: authorMemberUuid,
                      postUuid: author.id,
                      label: '유저 신고',
                    })
                : undefined
            }
          />
        ) : null}
      </BottomDrawer>
      <BottomDrawer
        open={Boolean(author) && postsOpen}
        title={`${author?.authorName ?? ''} 게시글`}
        onClose={() => setPostsOpen(false)}
      >
        <Text size="caption" tone="muted">
          총 {authorPosts.length}개
        </Text>
        {authorPosts.map((post) => (
          <Link
            key={post.id}
            href={`/community/${post.id}`}
            className="mt-3 block border-b border-[#e6d8d2] pb-3"
          >
            {post.category ? (
              <Text size="caption" tone="muted">
                {post.category}
              </Text>
            ) : null}
            <Text weight="medium" className="mt-1">
              {post.title}
            </Text>
            <Text size="caption" tone="muted" className="mt-1">
              {post.at}
            </Text>
          </Link>
        ))}
      </BottomDrawer>
      <BottomDrawer open={Boolean(menuId)} title="게시글" onClose={() => setMenuId(null)}>
        {menuPost?.mine ? (
          <>
            <Link
              href={menuId ? `/community/${menuId}/edit` : '/community'}
              className={textClass({ size: 'body' })}
            >
              수정
            </Link>
            <button
              type="button"
              className={`mt-3 block ${textClass({ size: 'body' })}`}
              onClick={() => {
                setDeleteId(menuId);
                setMenuId(null);
              }}
            >
              삭제
            </button>
          </>
        ) : (
          <div className="flex flex-col items-start gap-3">
            {menuPost && isReportId(menuPost.id) ? (
              <button
                type="button"
                className={textClass({ size: 'body' })}
                onClick={() =>
                  openReport({ targetType: 'POST', targetId: menuPost.id, label: '게시글 신고' })
                }
              >
                게시글 신고
              </button>
            ) : null}
            {menuPost && !menuPost.mine && isReportId(menuPost.authorMemberUuid ?? '') ? (
              <button
                type="button"
                className={textClass({ size: 'body' })}
                onClick={() =>
                  openReport({
                    targetType: 'MEMBER',
                    targetId: menuPost.authorMemberUuid ?? '',
                    postUuid: menuPost.id,
                    label: '유저 신고',
                  })
                }
              >
                유저 신고
              </button>
            ) : null}
          </div>
        )}
      </BottomDrawer>
      {report ? (
        <CommunityReportDrawer
          key={`${report.target.targetType}:${report.target.targetId}`}
          target={report.target}
          initialReasons={report.reasons}
          returnTo="/community"
          onClose={() => setReport(null)}
          requestIdFor={reportRequestId}
          onConfirmed={(input) => reportRequests.current.delete(JSON.stringify(input))}
        />
      ) : null}
      <MyConfirm
        open={Boolean(deleteId)}
        title="해당 글을 삭제하시겠습니까?"
        confirmLabel="확인"
        cancelLabel="취소"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!deleteId) return;
          const id = deleteId;
          startTransition(async () => {
            const result = await deleteCommunityPost(id);
            setDeleteId(null);
            if (!result.ok) {
              setActionError(result.message);
              return;
            }
            setRemoved((current) => [...current, id]);
            router.refresh();
          });
        }}
      />
    </BoardScreen>
  );
}

function newReportRequestId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}

function FeedPhoto({ src }: { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const photo = src && !failed ? src : communityFeedPlaceholder;
  return (
    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#f7e7db] shadow-[0_1px_2px_rgba(78,59,61,0.06)]">
      {/* Remote post files are served as URLs the mapper already resolved. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => {
          if (photo !== communityFeedPlaceholder) setFailedSrc(src);
        }}
      />
    </span>
  );
}
