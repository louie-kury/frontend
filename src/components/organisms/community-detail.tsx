'use client';

import { useRef, useState, useTransition, type PointerEvent } from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import {
  boardAuthor,
  communityFeedPlaceholder,
  type BoardPost,
} from '@/domains/board/domain/catalog';
import {
  communityFeedImage,
  toBoardPost,
  type CommunityPostView,
  type FeedResult,
} from '@/domains/board/domain/feed';
import {
  mergeCommentPage,
  publicationNotice,
  type CommentPage,
  type CommentSort,
  type CommunityComment,
} from '@/domains/board/domain/comments';
import { consultShareId, type ConsultShareDraft } from '@/domains/board/domain/share';
import { deleteCommunityPost } from '@/domains/board/interface/actions';
import {
  loadCommunityComments,
  saveCommunityComment,
} from '@/domains/board/interface/commentActions';
import {
  isReportId,
  type ReportSubmission,
  type ReportTarget,
} from '@/domains/moderation/domain/report';
import { loadReportReasons } from '@/domains/moderation/interface/actions';
import { CommunityReportDrawer } from '@/components/molecules/community-report-drawer';
import { BoardAuthorCard } from '@/components/molecules/board-author-card';
import { shareBoardText } from '@/components/molecules/board-post-card';
import { CommunityPostLike } from '@/components/molecules/community-post-like';
import { toggleBoardLike, useBoardLikes } from '@/components/molecules/board-likes';
import { ConsultShareCard } from '@/components/molecules/consult-share-card';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { ProfileMark } from '@/components/atoms/profile-mark';
import { BoardScreen } from '@/components/templates/board-screen';
import { useAuth } from '@/components/providers/AuthProvider';
import { Text, textClass } from '@/components/ui/type';

export function CommunityDetail({
  id,
  notice,
  shared,
  remote,
  authorPosts = [],
  initialComments,
  error = '',
}: {
  id: string;
  notice?: string;
  shared?: ConsultShareDraft | null;
  remote?: CommunityPostView | null;
  authorPosts?: BoardPost[];
  initialComments?: FeedResult<CommentPage>;
  error?: string;
}) {
  const router = useRouter();
  const { hasApiSession, isLoggedIn } = useAuth();
  const loginUrl = `/login?callbackUrl=${encodeURIComponent(`/community/${id}`)}`;
  const [, startTransition] = useTransition();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const post = remote ? toBoardPost(remote) : remote === null ? undefined : resolvePost(id, shared);
  const writer = post
    ? post.authorName
      ? {
          id: post.authorId,
          name: post.authorName,
          photo: '',
          mine: post.mine,
          clinic: undefined,
          title: undefined,
          field: undefined,
        }
      : boardAuthor(post.authorId)
    : undefined;
  const [comments, setComments] = useState<CommentPage>(
    initialComments?.ok ? initialComments.items : { comments: [], nextPage: null },
  );
  const [replies, setReplies] = useState<Record<string, CommentPage>>({});
  const [commentCount, setCommentCount] = useState(post?.comments ?? 0);
  const [commentError, setCommentError] = useState(
    initialComments?.ok === false ? initialComments.message : '',
  );
  const [publishError, setPublishError] = useState('');
  const [publishNotice, setPublishNotice] = useState('');
  const [commentPending, setCommentPending] = useState(false);
  const commentRequest = useRef(false);
  const pendingSubmissions = useRef(new Map<string, string>());
  const [deleteError, setDeleteError] = useState('');
  const [sort, setSort] = useState<CommentSort>('latest');
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [replyTo, setReplyTo] = useState<CommunityComment | null>(null);
  const likes = useBoardLikes();
  const [copied, setCopied] = useState(false);
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState<{
    target: ReportTarget;
    reasons: ReturnType<typeof loadReportReasons> | null;
  } | null>(null);
  const reportRequests = useRef(new Map<string, string>());
  const [deletePost, setDeletePost] = useState(false);
  const [authorOpen, setAuthorOpen] = useState(false);
  const [postsOpen, setPostsOpen] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);

  if (!post || !writer) {
    return (
      <BoardScreen title="커뮤니티" backHref="/community">
        <Text>{error || '글을 찾을 수 없습니다.'}</Text>
      </BoardScreen>
    );
  }

  const relatedPosts = authorPosts.length > 0 ? authorPosts : [];
  const name = post.authorName || writer.name || '알 수 없는 사용자';
  const profileSrc = post.profileImage || writer.photo;
  const gallery = (post.images ?? []).map((src) => src.trim()).filter(Boolean);
  const petPhoto = post.petImage?.trim() || post.pet?.photo?.trim() || '';
  const photos = gallery.length > 0 ? gallery : [petPhoto || communityFeedImage(post)];
  const badge = gallery.length > 0 && petPhoto ? petPhoto : '';
  const when = `${post.at}${post.edited ? ' · 수정됨' : ''}`;
  const pressed = Boolean(likes[`post:${post.id}`]);
  const likeCount = post.likes + (pressed ? 1 : 0);

  const canReportPost = Boolean(remote && !remote.mine && isReportId(remote.id));
  const authorMemberUuid = remote?.authorMemberUuid ?? '';
  const canReportAuthor = Boolean(!writer?.mine && isReportId(authorMemberUuid));

  function openReport(target: ReportTarget) {
    setMenu(false);
    setAuthorOpen(false);
    setReport({
      target,
      reasons: hasApiSession ? loadReportReasons(target.targetType) : null,
    });
  }

  function reportRequestId(input: ReportSubmission) {
    const submission = JSON.stringify(input);
    const requestId = reportRequests.current.get(submission) ?? commentRequestId();
    reportRequests.current.set(submission, requestId);
    return requestId;
  }

  function pinThread() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const footer = fieldRef.current?.closest('form')?.parentElement?.parentElement;
        const scroller = footer?.parentElement?.querySelector(':scope > div.overflow-y-auto');
        if (scroller instanceof HTMLElement) scroller.scrollTop = scroller.scrollHeight;
      });
    });
  }

  function beginReplyFocus() {
    setReplyTo(null);
    setFocused(true);
    requestAnimationFrame(() => fieldRef.current?.focus());
    pinThread();
  }

  function beginReply(comment: CommunityComment) {
    setReplyTo(comment);
    setFocused(true);
    requestAnimationFrame(() => fieldRef.current?.focus());
    pinThread();
  }

  async function runCommentRequest(task: () => Promise<unknown>, onError: () => void) {
    if (commentRequest.current) return;
    commentRequest.current = true;
    setCommentPending(true);
    try {
      await task();
    } catch {
      onError();
    } finally {
      commentRequest.current = false;
      setCommentPending(false);
    }
  }

  async function fetchComments(parentId: string | null, page: number, nextSort: CommentSort) {
    setCommentError('');
    setPublishNotice('');
    const result = await loadCommunityComments(id, parentId, page, nextSort, page === 0);
    if (!result.ok) {
      setCommentError(result.message);
      return null;
    }
    if (result.commentCount === null) {
      setCommentError('댓글 수를 불러오지 못했습니다. 새로고침해 주세요.');
    } else if (result.commentCount !== undefined) {
      setCommentCount(result.commentCount);
    }
    if (parentId) {
      setReplies((current) => ({
        ...current,
        [parentId]: mergeCommentPage(page > 0 ? current[parentId] : undefined, result.items),
      }));
      setOpenReplies((current) => ({ ...current, [parentId]: true }));
    } else {
      setSort(nextSort);
      setComments((current) => mergeCommentPage(page > 0 ? current : undefined, result.items));
      if (page === 0) {
        setReplies({});
        setOpenReplies({});
      }
    }
    return result.items;
  }

  function loadComments(parentId: string | null, page: number, nextSort = sort) {
    return runCommentRequest(
      () => fetchComments(parentId, page, nextSort),
      () => setCommentError('댓글을 불러오지 못했습니다. 다시 시도해 주세요.'),
    );
  }

  function toggleReplies(parentId: string) {
    if (openReplies[parentId]) {
      setOpenReplies((current) => ({ ...current, [parentId]: false }));
      return;
    }
    void loadComments(parentId, 0);
  }

  function publish() {
    const body = text.trim();
    if (!body || !remote || !hasApiSession) return;
    const parentId = replyTo?.id;
    void runCommentRequest(
      async () => {
        setPublishError('');
        setPublishNotice('');
        const draft = JSON.stringify([parentId, body]);
        const requestId = pendingSubmissions.current.get(draft) ?? commentRequestId();
        pendingSubmissions.current.set(draft, requestId);
        const result = await saveCommunityComment(id, body, parentId, requestId);
        if (!result.ok) {
          setPublishError(result.message);
          return;
        }

        pendingSubmissions.current.delete(draft);
        setText('');
        setReplyTo(null);
        setFocused(false);
        fieldRef.current?.blur();
        const order = parentId ? 'latest' : sort;
        const page = await fetchComments(parentId ?? null, 0, order).catch(() => null);
        setPublishNotice(publicationNotice(page, result.commentId, order));
        pinThread();
      },
      () => setPublishError('등록 결과를 확인하지 못했습니다. 새로고침해 댓글을 확인해 주세요.'),
    );
  }

  return (
    <BoardScreen
      title="커뮤니티"
      backHref="/community"
      notice={notice === 'saved' ? '글을 수정했습니다.' : undefined}
      footer={
        remote && !hasApiSession ? (
          <Link href={loginUrl} className={textClass({ tone: 'brand' })}>
            {isLoggedIn
              ? '아이디로 로그인하면 댓글과 답글을 남길 수 있습니다.'
              : '로그인하고 댓글 남기기'}
          </Link>
        ) : remote ? (
          <div className="border-t border-[#efe4dc] pt-2">
            {replyTo ? (
              <div className="mb-2 flex items-center gap-3">
                <p
                  className={`min-w-0 flex-1 truncate ${textClass({ size: 'caption', tone: 'muted' })}`}
                >
                  <Text as="span" size="caption" weight="medium">
                    {replyTo.authorName || '알 수 없는 사용자'}
                  </Text>
                  에게 답글
                </p>
                <button
                  type="button"
                  aria-label="답글 취소"
                  className={`shrink-0 px-1 ${textClass({ size: 'caption', tone: 'muted' })}`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setReplyTo(null)}
                >
                  취소
                </button>
              </div>
            ) : null}
            <form
              className="flex items-end gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                publish();
              }}
            >
              <textarea
                ref={fieldRef}
                value={text}
                readOnly={commentPending}
                rows={focused ? 3 : 1}
                onChange={(event) => setText(event.target.value)}
                onFocus={() => {
                  setFocused(true);
                  pinThread();
                }}
                onBlur={() => setFocused(false)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder={replyTo ? '답글을 입력해주세요.' : '댓글을 입력해주세요.'}
                aria-label={
                  replyTo
                    ? `${replyTo.authorName || '알 수 없는 사용자'}에게 답글`
                    : '댓글을 입력해주세요.'
                }
                className={`max-h-36 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-2.5 outline-none placeholder:text-[#8d7266] ${textClass({ size: 'lead' })}`}
              />
              <button
                type="submit"
                disabled={commentPending || !text.trim()}
                className={`mb-2 shrink-0 px-1 disabled:text-[#e6d8d2] ${textClass({ size: 'body', weight: 'medium' })}`}
                onMouseDown={(event) => event.preventDefault()}
              >
                등록
              </button>
            </form>
            {publishError ? (
              <Text role="alert" size="caption" tone="accent">
                {publishError}
              </Text>
            ) : null}
            {publishNotice ? (
              <Text role="status" size="caption" tone="muted">
                {publishNotice}
              </Text>
            ) : null}
          </div>
        ) : undefined
      }
    >
      <article className="border-b border-[#efe4dc] pb-4">
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            aria-label={`${name} 프로필`}
            onClick={() => setAuthorOpen(true)}
            className="relative shrink-0"
          >
            <ProfileMark src={profileSrc} name={name} size={40} />
            {badge ? (
              <span className="absolute -right-1 -bottom-0.5 rounded-full ring-2 ring-[#faf6f2]">
                <ProfileMark src={badge} name="반려동물" size={18} />
              </span>
            ) : null}
          </button>
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setAuthorOpen(true)}
              className="block w-full truncate text-left text-sm leading-[22px] font-medium text-[#4e3b3d]"
            >
              {name}
            </button>
            <p className="truncate text-xs leading-[18px] text-[#8d7266]">
              {post.category ? `${post.category} · ${when}` : when}
            </p>
          </div>
          {(writer.mine && !post.id.startsWith('shared-')) || canReportPost ? (
            <button
              type="button"
              aria-label="더보기"
              onClick={() => setMenu(true)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#8d7266]"
            >
              <MoreHorizontal size={20} aria-hidden />
            </button>
          ) : null}
        </div>
        <div className="mt-3">
          <FeedCarousel images={photos} onOpen={setZoom} />
        </div>
        <div className="mt-2.5 flex items-center gap-4">
          {remote ? (
            <CommunityPostLike
              key={`${remote.id}:${remote.likedByMe}`}
              postId={remote.id}
              count={remote.likes}
              likedByMe={remote.likedByMe}
            />
          ) : (
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() =>
                hasApiSession ? toggleBoardLike(`post:${post.id}`) : router.push(loginUrl)
              }
              className={textClass({
                size: 'caption',
                tone: pressed ? 'accent' : 'muted',
                weight: pressed ? 'medium' : 'regular',
              })}
            >
              좋아요 {likeCount}
            </button>
          )}
          <button
            type="button"
            onClick={() => beginReplyFocus()}
            className={textClass({ size: 'caption', tone: 'muted' })}
          >
            댓글 {commentCount}
          </button>
          <button
            type="button"
            onClick={() => {
              const summary = post.share
                ? `상담 기록 · ${post.share.symptom} · ${post.share.method} · ${post.share.date}`
                : post.body.slice(0, 80);
              void shareBoardText(summary).then((result) => {
                if (result === 'copied') setCopied(true);
              });
            }}
            className={textClass({ size: 'caption', tone: 'muted' })}
          >
            공유
          </button>
        </div>
        {post.title || post.body ? (
          <p className="mt-1.5 text-sm leading-[22px] break-words whitespace-pre-wrap text-[#4e3b3d]">
            <span className="font-medium">{name}</span>
            {post.title ? <span> {post.title}</span> : null}
            {post.body ? (
              <span className="font-normal">
                {post.title ? '\n' : ' '}
                {post.body}
              </span>
            ) : null}
          </p>
        ) : null}
        {post.share ? <ConsultShareCard share={post.share} /> : null}
        {copied ? (
          <Text size="caption" tone="muted" className="mt-1.5">
            링크를 복사했습니다.
          </Text>
        ) : null}
        {deleteError ? (
          <Text size="caption" tone="danger" className="mt-1.5">
            {deleteError}
          </Text>
        ) : null}
      </article>
      {remote ? (
        <>
          <div
            className="flex items-center justify-between gap-3"
            role="group"
            aria-label="댓글 정렬"
          >
            <Text size="caption" tone="muted">
              댓글 {commentCount}
            </Text>
            <span className="flex gap-3">
              {(['latest', 'popular'] as const).map((order) => (
                <button
                  key={order}
                  type="button"
                  aria-pressed={sort === order}
                  disabled={commentPending}
                  onClick={() => void loadComments(null, 0, order)}
                  className={textClass({
                    size: 'caption',
                    tone: sort === order ? 'ink' : 'muted',
                    weight: sort === order ? 'medium' : 'regular',
                  })}
                >
                  {order === 'latest' ? '최신순' : '인기순'}
                </button>
              ))}
            </span>
          </div>
          {commentError ? (
            <Text role="alert" size="caption" tone="accent">
              {commentError}
            </Text>
          ) : null}
          {comments.comments.length === 0 && !commentError && !publishNotice ? (
            <Text tone="muted" className="py-8 text-center">
              {commentCount > 0 ? '댓글 목록을 다시 불러와 주세요.' : '첫 댓글을 남겨 보세요.'}
            </Text>
          ) : null}
          <div>
            {comments.comments.map((comment) => (
              <CommentBlock
                key={comment.id}
                comment={comment}
                replies={replies}
                liked={likes}
                openReplies={openReplies}
                pending={commentPending}
                onToggle={toggleReplies}
                onMore={(parentId, page) => void loadComments(parentId, page)}
                onReply={hasApiSession ? beginReply : () => router.push(loginUrl)}
                onLike={hasApiSession ? toggleBoardLike : () => router.push(loginUrl)}
                onReport={(targetId) =>
                  openReport({ targetType: 'COMMENT', targetId, label: '댓글 신고' })
                }
                onReportAuthor={(memberId) =>
                  openReport({
                    targetType: 'MEMBER',
                    targetId: memberId,
                    postUuid: post.id,
                    label: '유저 신고',
                  })
                }
              />
            ))}
          </div>
          {comments.nextPage !== null ? (
            <button
              type="button"
              disabled={commentPending}
              onClick={() => void loadComments(null, comments.nextPage ?? 0)}
              className={textClass({ size: 'caption', tone: 'muted' })}
            >
              댓글 더 보기
            </button>
          ) : null}
        </>
      ) : null}
      <BottomDrawer open={menu} title="게시글" onClose={() => setMenu(false)}>
        {writer.mine ? (
          <>
            <Link href={`/community/${post.id}/edit`} className={textClass({ size: 'body' })}>
              수정
            </Link>
            <button
              type="button"
              className={`mt-3 block ${textClass({ size: 'body' })}`}
              onClick={() => {
                setMenu(false);
                setDeletePost(true);
              }}
            >
              삭제
            </button>
          </>
        ) : canReportPost ? (
          <div className="flex flex-col items-start gap-3">
            <button
              type="button"
              className={textClass({ size: 'body' })}
              onClick={() =>
                openReport({ targetType: 'POST', targetId: post.id, label: '게시글 신고' })
              }
            >
              게시글 신고
            </button>
            {canReportAuthor ? (
              <button
                type="button"
                className={textClass({ size: 'body' })}
                onClick={() =>
                  openReport({
                    targetType: 'MEMBER',
                    targetId: authorMemberUuid,
                    postUuid: post.id,
                    label: '유저 신고',
                  })
                }
              >
                유저 신고
              </button>
            ) : null}
          </div>
        ) : null}
      </BottomDrawer>
      {report ? (
        <CommunityReportDrawer
          key={`${report.target.targetType}:${report.target.targetId}`}
          target={report.target}
          initialReasons={report.reasons}
          returnTo={`/community/${post.id}`}
          onClose={() => setReport(null)}
          requestIdFor={reportRequestId}
          onConfirmed={(input) => reportRequests.current.delete(JSON.stringify(input))}
        />
      ) : null}
      <BottomDrawer
        open={authorOpen && !postsOpen}
        title="프로필 보기"
        onClose={() => setAuthorOpen(false)}
      >
        <BoardAuthorCard
          author={{
            name: writer.name,
            photo: writer.photo,
            clinic: writer.clinic,
            title: writer.title,
            field: writer.field,
          }}
          posts={relatedPosts.map((item) => ({
            id: item.id,
            category: item.category,
            body: item.title || item.body,
            at: item.at,
          }))}
          liked={Boolean(likes[`profile:${writer.id}`])}
          onLike={() => toggleBoardLike(`profile:${writer.id}`)}
          onPosts={() => setPostsOpen(true)}
          onReport={
            canReportAuthor
              ? () =>
                  openReport({
                    targetType: 'MEMBER',
                    targetId: authorMemberUuid,
                    postUuid: post.id,
                    label: '유저 신고',
                  })
              : undefined
          }
        />
      </BottomDrawer>
      <BottomDrawer
        open={postsOpen}
        title={`${writer.name} 게시글`}
        onClose={() => setPostsOpen(false)}
      >
        <Text size="caption" tone="muted">
          총 {relatedPosts.length} 개
        </Text>
        {relatedPosts.map((item) => (
          <Link key={item.id} href={`/community/${item.id}`} className="mt-3 flex flex-col gap-1">
            <Text size="caption" tone="brand">
              {item.category}
            </Text>
            <Text size="caption" className="line-clamp-2">
              {item.title || item.body}
            </Text>
          </Link>
        ))}
      </BottomDrawer>
      <MyConfirm
        open={deletePost}
        title="해당 글을 삭제하시겠습니까?"
        confirmLabel="확인"
        cancelLabel="취소"
        onCancel={() => setDeletePost(false)}
        onConfirm={() => {
          if (!post.authorName) {
            router.push('/community');
            return;
          }
          startTransition(async () => {
            const result = await deleteCommunityPost(post.id);
            if (!result.ok) {
              setDeleteError(result.message);
              setDeletePost(false);
              return;
            }
            router.push('/community');
            router.refresh();
          });
        }}
      />
      {zoom ? (
        <button
          type="button"
          aria-label="이미지 닫기"
          className="absolute inset-0 z-40 flex items-center justify-center bg-[#1c1416]/80 p-6"
          onClick={() => setZoom(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom} alt="" className="max-h-full w-full object-contain" />
        </button>
      ) : null}
    </BoardScreen>
  );
}

function CommentBlock({
  comment,
  replies,
  liked,
  openReplies,
  pending,
  onToggle,
  onMore,
  onLike,
  onReply,
  onReport,
  onReportAuthor,
}: {
  comment: CommunityComment;
  replies: Record<string, CommentPage>;
  liked: Record<string, true>;
  openReplies: Record<string, boolean>;
  pending: boolean;
  onToggle: (id: string) => void;
  onMore: (id: string, page: number) => void;
  onLike: (key: string) => void;
  onReply: (comment: CommunityComment) => void;
  onReport: (commentId: string) => void;
  onReportAuthor: (memberId: string) => void;
}) {
  const page = replies[comment.id];
  const replyCount =
    page?.totalElements ?? (page?.nextPage === null ? page.comments.length : comment.replyCount);
  const open = openReplies[comment.id];
  const likeKey = 'comment:' + comment.id;
  const toggled = Boolean(liked[likeKey]);
  const pressed = toggled ? !comment.likedByMe : comment.likedByMe;
  const likeCount = comment.likes + (toggled ? (pressed ? 1 : -1) : 0);
  const quiet = textClass({ size: 'caption', tone: 'muted' });
  return (
    <article className="border-b border-[#efe4dc]">
      <div className="flex gap-2.5 py-3">
        <ProfileMark src={comment.authorPhoto} name={comment.authorName} size={32} />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-[22px] break-words text-[#4e3b3d]">
            {!comment.deleted ? (
              <span className="font-medium">{comment.authorName || '알 수 없는 사용자'}</span>
            ) : null}
            {comment.mine ? (
              <span className="ml-1 text-xs leading-[18px] font-normal text-[#8d7266]">나</span>
            ) : null}
            <span className="font-normal"> {comment.body}</span>
          </p>
          <div className="mt-1 flex gap-3">
            <span className={quiet}>{comment.at}</span>
            <button
              type="button"
              aria-pressed={pressed}
              onClick={() => onLike(likeKey)}
              className={textClass({
                size: 'caption',
                tone: pressed ? 'accent' : 'muted',
                weight: pressed ? 'medium' : 'regular',
              })}
            >
              좋아요 {Math.max(0, likeCount)}
            </button>
            {comment.canReply ? (
              <button
                type="button"
                disabled={pending}
                onClick={() => onReply(comment)}
                className={quiet}
              >
                답글
              </button>
            ) : null}
            {!comment.mine && !comment.deleted && isReportId(comment.id) ? (
              <button type="button" onClick={() => onReport(comment.id)} className={quiet}>
                댓글 신고
              </button>
            ) : null}
            {!comment.mine &&
            !comment.deleted &&
            comment.authorMemberUuid &&
            isReportId(comment.authorMemberUuid) ? (
              <button
                type="button"
                onClick={() => onReportAuthor(comment.authorMemberUuid ?? '')}
                className={quiet}
              >
                유저 신고
              </button>
            ) : null}
          </div>
        </div>
      </div>
      {replyCount > 0 ? (
        <button
          type="button"
          aria-expanded={Boolean(open)}
          disabled={pending}
          onClick={() => onToggle(comment.id)}
          className={'mb-3 ml-4 flex items-center gap-3 py-1 ' + quiet}
        >
          <span className="h-px w-6 bg-[#e6d8d2]" aria-hidden="true" />
          {open ? '답글 접기' : '답글 ' + replyCount + '개'}
        </button>
      ) : null}
      {open && page ? (
        <div className="mb-2 ml-4 border-l border-[#efe4dc] pl-3">
          {page.comments.map((reply) => (
            <CommentBlock
              key={reply.id}
              comment={reply}
              replies={replies}
              liked={liked}
              openReplies={openReplies}
              pending={pending}
              onToggle={onToggle}
              onMore={onMore}
              onLike={onLike}
              onReply={onReply}
              onReport={onReport}
              onReportAuthor={onReportAuthor}
            />
          ))}
          {page.nextPage !== null ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => onMore(comment.id, page.nextPage ?? 0)}
              className={'py-2 ' + quiet}
            >
              답글 더 보기
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function commentRequestId() {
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

function resolvePost(id: string, shared?: ConsultShareDraft | null): BoardPost | undefined {
  if (id !== 'shared' || !shared) return undefined;
  return {
    id: consultShareId(shared),
    authorId: 'snack',
    category: '정보',
    title: `${shared.symptom} 상담 기록`,
    body: shared.note || '상담 내용 원문은 올리지 않았어요.',
    pet: { name: '초코', species: '강아지', photo: '/consult/pet-choco.png' },
    at: '방금',
    likes: 0,
    comments: 0,
    share: { symptom: shared.symptom, method: shared.method, date: shared.date },
  };
}

function FeedCarousel({ images, onOpen }: { images: string[]; onOpen: (src: string) => void }) {
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [index, setIndex] = useState(0);
  const [dragging, setDragging] = useState(false);

  function go(next: number) {
    const element = scroller.current;
    if (!element) return;
    const clamped = Math.min(images.length - 1, Math.max(0, next));
    element.scrollTo({ left: clamped * element.clientWidth, behavior: 'smooth' });
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch' || images.length < 2 || event.button !== 0) return;
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      left: event.currentTarget.scrollLeft,
      moved: false,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const element = scroller.current;
    if (!start || !element || start.pointerId !== event.pointerId) return;
    const delta = event.clientX - start.x;
    if (Math.abs(delta) > 6) start.moved = true;
    element.scrollLeft = start.left - delta;
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const element = scroller.current;
    if (!start || start.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (!element || !start.moved) return;
    suppressClick.current = true;
    window.setTimeout(() => {
      suppressClick.current = false;
    }, 50);
    const width = element.clientWidth || 1;
    const next = Math.min(images.length - 1, Math.max(0, Math.round(element.scrollLeft / width)));
    element.scrollTo({ left: next * width, behavior: 'smooth' });
  }

  return (
    <div className="relative min-w-0">
      <div
        ref={scroller}
        className={`flex w-full min-w-0 snap-x snap-mandatory scrollbar-none overflow-x-auto ${
          images.length > 1 ? (dragging ? 'cursor-grabbing snap-none' : 'cursor-grab') : ''
        }`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onScroll={(event) => {
          const width = event.currentTarget.clientWidth || 1;
          setIndex(
            Math.min(
              images.length - 1,
              Math.max(0, Math.round(event.currentTarget.scrollLeft / width)),
            ),
          );
        }}
      >
        {images.map((src, imageIndex) => (
          <button
            key={`${src}-${imageIndex}`}
            type="button"
            aria-label={`이미지 ${imageIndex + 1}`}
            onClick={() => {
              if (suppressClick.current) {
                suppressClick.current = false;
                return;
              }
              onOpen(src);
            }}
            className="w-full shrink-0 snap-center"
          >
            <FeedFrame src={src} />
          </button>
        ))}
      </div>
      {images.length > 1 ? (
        <>
          {index > 0 ? (
            <button
              type="button"
              aria-label="이전 이미지"
              onClick={() => go(index - 1)}
              className="absolute top-1/2 left-2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#1c1416]/55 text-white pointer-fine:flex"
            >
              <ChevronLeft size={18} aria-hidden />
            </button>
          ) : null}
          {index < images.length - 1 ? (
            <button
              type="button"
              aria-label="다음 이미지"
              onClick={() => go(index + 1)}
              className="absolute top-1/2 right-2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full bg-[#1c1416]/55 text-white pointer-fine:flex"
            >
              <ChevronRight size={18} aria-hidden />
            </button>
          ) : null}
          <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-[#1c1416]/55 px-2 py-0.5 text-xs leading-[18px] text-white">
            {index + 1}/{images.length}
          </span>
          <div className="mt-2 flex justify-center gap-1.5" aria-hidden="true">
            {images.map((src, imageIndex) => (
              <span
                key={`${src}-${imageIndex}`}
                className={`size-1.5 rounded-full ${imageIndex === index ? 'bg-[#4e3b3d]' : 'bg-[#e6d8d2]'}`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function FeedFrame({ src }: { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const photo = src && !failed ? src : communityFeedPlaceholder;
  return (
    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#f7e7db] shadow-[0_1px_2px_rgba(78,59,61,0.06)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => {
          if (photo !== communityFeedPlaceholder) setFailedSrc(src);
        }}
      />
    </span>
  );
}
