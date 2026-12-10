'use client';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  boardAuthor,
  commentsFor,
  communityFeedPlaceholder,
  type BoardPost,
} from '@/domains/board/domain/catalog';
import {
  communityFeedImage,
  toBoardPost,
  type CommunityPostView,
} from '@/domains/board/domain/feed';
import { consultShareId, type ConsultShareDraft } from '@/domains/board/domain/share';
import { deleteCommunityPost } from '@/domains/board/interface/actions';
import { BoardAuthorCard } from '@/components/molecules/board-author-card';
import { shareBoardText } from '@/components/molecules/board-post-card';
import { toggleBoardLike, useBoardLikes } from '@/components/molecules/board-likes';
import { ConsultShareCard } from '@/components/molecules/consult-share-card';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { ProfileMark } from '@/components/atoms/profile-mark';
import { BoardScreen } from '@/components/templates/board-screen';
import { Text, textClass } from '@/components/ui/type';

type Thread = {
  id: string;
  parentId?: string;
  authorId: string;
  body: string;
  at: string;
  likes: number;
};

const replyFoldAt = 3;

export function CommunityDetail({
  id,
  notice,
  shared,
  remote,
  authorPosts = [],
  error = '',
}: {
  id: string;
  notice?: string;
  shared?: ConsultShareDraft | null;
  remote?: CommunityPostView | null;
  authorPosts?: BoardPost[];
  error?: string;
}) {
  const router = useRouter();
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
  const [items, setItems] = useState<Thread[]>(() =>
    post && !post.authorName && !post.id.startsWith('shared-') ? commentsFor(post.id) : [],
  );
  const [deleteError, setDeleteError] = useState('');
  const [sort, setSort] = useState<'popular' | 'new'>('new');
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [replyTo, setReplyTo] = useState<Thread | null>(null);
  const likes = useBoardLikes();
  const [copied, setCopied] = useState(false);
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [menu, setMenu] = useState(false);
  const [deletePost, setDeletePost] = useState(false);
  const [deleteComment, setDeleteComment] = useState<string | null>(null);
  const [authorOpen, setAuthorOpen] = useState(false);
  const [postsOpen, setPostsOpen] = useState(false);
  const [zoom, setZoom] = useState<string | null>(null);

  const roots = useMemo(() => {
    const list = items.filter((item) => !item.parentId);
    return sort === 'popular' ? [...list].sort((a, b) => b.likes - a.likes) : list;
  }, [items, sort]);

  if (!post || !writer) {
    return (
      <BoardScreen title="커뮤니티" backHref="/community">
        <Text>{error || '글을 찾을 수 없습니다.'}</Text>
      </BoardScreen>
    );
  }

  const relatedPosts = authorPosts.length > 0 ? authorPosts : [];
  const replyAuthor = replyTo ? boardAuthor(replyTo.authorId) : undefined;
  const name = post.authorName || writer.name || '알 수 없는 사용자';
  const profileSrc = post.profileImage || writer.photo;
  const gallery = (post.images ?? []).map((src) => src.trim()).filter(Boolean);
  const petPhoto = post.petImage?.trim() || post.pet?.photo?.trim() || '';
  const photos = gallery.length > 0 ? gallery : [petPhoto || communityFeedImage(post)];
  const badge = gallery.length > 0 && petPhoto ? petPhoto : '';
  const when = `${post.at}${post.edited ? ' · 수정됨' : ''}`;
  const pressed = Boolean(likes[`post:${post.id}`]);
  const likeCount = post.likes + (pressed ? 1 : 0);
  const commentCount = items.length || post.comments;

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

  function beginReply(comment: Thread) {
    setReplyTo(comment);
    setFocused(true);
    requestAnimationFrame(() => fieldRef.current?.focus());
    pinThread();
  }

  function publish() {
    const body = text.trim();
    if (!body) return;
    const parentId = replyTo?.id;
    const rootId = replyTo ? threadRootId(replyTo, items) : undefined;
    setItems((current) => [
      ...current,
      {
        id: `local-${current.length + 1}`,
        parentId,
        authorId: 'snack',
        body,
        at: '방금',
        likes: 0,
      },
    ]);
    if (rootId) setOpenReplies((current) => ({ ...current, [rootId]: true }));
    setText('');
    setReplyTo(null);
    setFocused(false);
    fieldRef.current?.blur();
    pinThread();
  }

  return (
    <BoardScreen
      title="커뮤니티"
      backHref="/community"
      notice={notice === 'saved' ? '글을 수정했습니다.' : undefined}
      footer={
        <div className="border-t border-[#efe4dc] pt-2">
          {replyTo ? (
            <div className="mb-2 flex items-center gap-3">
              <p
                className={`min-w-0 flex-1 truncate ${textClass({ size: 'caption', tone: 'muted' })}`}
              >
                <Text as="span" size="caption" weight="medium">
                  {replyAuthor?.name ?? '작성자'}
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
                replyTo ? `${replyAuthor?.name ?? '작성자'}에게 답글` : '댓글을 입력해주세요.'
              }
              className={`max-h-36 min-h-11 min-w-0 flex-1 resize-none overflow-y-auto bg-transparent py-2.5 outline-none placeholder:text-[#8d7266] ${textClass({ size: 'lead' })}`}
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className={`mb-2 shrink-0 px-1 disabled:text-[#e6d8d2] ${textClass({ size: 'body', weight: 'medium' })}`}
              onMouseDown={(event) => event.preventDefault()}
            >
              등록
            </button>
          </form>
        </div>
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
          {writer.mine && !post.id.startsWith('shared-') ? (
            <button
              type="button"
              aria-label="더보기"
              onClick={() => setMenu(true)}
              className="shrink-0 text-xs leading-[18px] text-[#8d7266]"
            >
              더보기
            </button>
          ) : null}
        </div>
        <div className="mt-3">
          <FeedCarousel images={photos} onOpen={setZoom} />
        </div>
        <div className="mt-2.5 flex items-center gap-4">
          <button
            type="button"
            aria-pressed={pressed}
            onClick={() => toggleBoardLike(`post:${post.id}`)}
            className={textClass({
              size: 'caption',
              tone: pressed ? 'accent' : 'muted',
              weight: pressed ? 'medium' : 'regular',
            })}
          >
            좋아요 {likeCount}
          </button>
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
      <div className="flex items-center justify-between gap-3" role="group" aria-label="댓글 정렬">
        <Text size="caption" tone="muted">
          댓글 {commentCount}
        </Text>
        <span className="flex gap-3">
          <button
            type="button"
            aria-pressed={sort === 'new'}
            onClick={() => setSort('new')}
            className={textClass({
              size: 'caption',
              tone: sort === 'new' ? 'ink' : 'muted',
              weight: sort === 'new' ? 'medium' : 'regular',
            })}
          >
            최신순
          </button>
          <button
            type="button"
            aria-pressed={sort === 'popular'}
            onClick={() => setSort('popular')}
            className={textClass({
              size: 'caption',
              tone: sort === 'popular' ? 'ink' : 'muted',
              weight: sort === 'popular' ? 'medium' : 'regular',
            })}
          >
            인기순
          </button>
        </span>
      </div>
      {roots.length === 0 ? (
        <Text tone="muted" className="py-8 text-center">
          {post.comments > 0
            ? `댓글 ${post.comments}개가 있습니다. 댓글 서비스가 응답하지 않아 내용은 표시하지 않습니다.`
            : '첫 댓글을 남겨 보세요.'}
        </Text>
      ) : (
        <div>
          {roots.map((comment) => (
            <CommentBlock
              key={comment.id}
              comment={comment}
              replies={repliesUnder(comment.id, items)}
              liked={likes}
              open={repliesOpen(comment.id, repliesUnder(comment.id, items).length, openReplies)}
              onToggle={() =>
                setOpenReplies((current) => ({
                  ...current,
                  [comment.id]: !repliesOpen(
                    comment.id,
                    repliesUnder(comment.id, items).length,
                    current,
                  ),
                }))
              }
              onLike={(target) => toggleBoardLike(`comment:${target}`)}
              onReply={beginReply}
              onDelete={setDeleteComment}
              items={items}
            />
          ))}
        </div>
      )}
      <BottomDrawer open={menu} title="게시글" onClose={() => setMenu(false)}>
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
      </BottomDrawer>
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
      <MyConfirm
        open={Boolean(deleteComment)}
        title="해당 댓글을 삭제하시겠습니까?"
        confirmLabel="확인"
        cancelLabel="취소"
        onCancel={() => setDeleteComment(null)}
        onConfirm={() => {
          if (!deleteComment) return;
          const gone = subtreeIds(deleteComment, items);
          setItems((current) => current.filter((item) => !gone.has(item.id)));
          setDeleteComment(null);
          if (replyTo && gone.has(replyTo.id)) setReplyTo(null);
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
  open,
  onToggle,
  onLike,
  onReply,
  onDelete,
  items,
}: {
  comment: Thread;
  replies: Thread[];
  liked: Record<string, true>;
  open: boolean;
  onToggle: () => void;
  onLike: (id: string) => void;
  onReply: (comment: Thread) => void;
  onDelete: (id: string) => void;
  items: Thread[];
}) {
  const author = boardAuthor(comment.authorId);
  const folded = replies.length >= replyFoldAt && !open;
  return (
    <article className="border-b border-[#efe4dc]">
      <CommentRow
        comment={comment}
        authorName={author?.name ?? ''}
        authorPhoto={author?.photo}
        mine={author?.mine}
        liked={Boolean(liked[`comment:${comment.id}`])}
        onLike={() => onLike(comment.id)}
        onReply={() => onReply(comment)}
        onDelete={() => onDelete(comment.id)}
      />
      {folded ? (
        <button
          type="button"
          onClick={onToggle}
          className={`mb-3 ml-4 flex items-center gap-3 py-1 ${textClass({ size: 'caption', tone: 'muted' })}`}
        >
          <span className="h-px w-6 bg-[#e6d8d2]" aria-hidden="true" />
          답글 {replies.length}개
        </button>
      ) : replies.length > 0 ? (
        <div className="mb-2 ml-9 border-l border-[#efe4dc] pl-3">
          {replies.map((reply) => {
            const replyAuthor = boardAuthor(reply.authorId);
            const parent = items.find((item) => item.id === reply.parentId);
            const answering =
              parent && parent.id !== comment.id ? boardAuthor(parent.authorId)?.name : undefined;
            return (
              <CommentRow
                key={reply.id}
                comment={reply}
                authorName={replyAuthor?.name ?? ''}
                authorPhoto={replyAuthor?.photo}
                mine={replyAuthor?.mine}
                liked={Boolean(liked[`comment:${reply.id}`])}
                answering={answering}
                onLike={() => onLike(reply.id)}
                onReply={() => onReply(reply)}
                onDelete={() => onDelete(reply.id)}
              />
            );
          })}
          {replies.length >= replyFoldAt ? (
            <button
              type="button"
              onClick={onToggle}
              className={`py-2 ${textClass({ size: 'caption', tone: 'muted' })}`}
            >
              답글 접기
            </button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function CommentRow({
  comment,
  authorName,
  authorPhoto,
  mine,
  liked,
  answering,
  onLike,
  onReply,
  onDelete,
}: {
  comment: Thread;
  authorName: string;
  authorPhoto?: string;
  mine?: boolean;
  liked: boolean;
  answering?: string;
  onLike: () => void;
  onReply: () => void;
  onDelete: () => void;
}) {
  const quiet = textClass({ size: 'caption', tone: 'muted' });
  return (
    <div className="flex gap-2.5 py-3">
      <ProfileMark src={authorPhoto} name={authorName} size={32} />
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-[22px] break-words text-[#4e3b3d]">
          <span className="font-medium">{authorName}</span>
          {mine ? (
            <span className="ml-1 text-xs leading-[18px] font-normal text-[#8d7266]">나</span>
          ) : null}
          {answering ? <span className="text-[#8d7266]"> {answering}에게</span> : null}
          <span className="font-normal"> {comment.body}</span>
        </p>
        <div className="mt-1 flex gap-3">
          <span className={quiet}>{comment.at}</span>
          <button
            type="button"
            aria-pressed={liked}
            onClick={onLike}
            className={textClass({
              size: 'caption',
              tone: liked ? 'accent' : 'muted',
              weight: liked ? 'medium' : 'regular',
            })}
          >
            좋아요 {comment.likes + (liked ? 1 : 0)}
          </button>
          <button type="button" onClick={onReply} className={quiet}>
            답글
          </button>
          {mine ? (
            <button type="button" onClick={onDelete} className={quiet}>
              삭제
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function threadRootId(comment: Thread, list: Thread[]) {
  let current = comment;
  const seen = new Set<string>();
  while (current.parentId && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = list.find((item) => item.id === current.parentId);
    if (!parent) break;
    current = parent;
  }
  return current.id;
}

function repliesUnder(rootId: string, list: Thread[]) {
  return list.filter((item) => item.id !== rootId && threadRootId(item, list) === rootId);
}

function repliesOpen(rootId: string, count: number, openReplies: Record<string, boolean>) {
  if (rootId in openReplies) return openReplies[rootId];
  return count < replyFoldAt;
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
  const [index, setIndex] = useState(0);
  return (
    <div className="relative">
      <div
        className="flex snap-x snap-mandatory scrollbar-none overflow-x-auto"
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
            onClick={() => onOpen(src)}
            className="w-full shrink-0 snap-center"
          >
            <FeedFrame src={src} />
          </button>
        ))}
      </div>
      {images.length > 1 ? (
        <>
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
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  const photo = src && !failed ? src : communityFeedPlaceholder;
  return (
    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-[8px] bg-[#f7e7db] shadow-[0_1px_2px_rgba(78,59,61,0.06)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        onError={() => {
          if (photo !== communityFeedPlaceholder) setFailed(true);
        }}
      />
    </span>
  );
}

function subtreeIds(rootId: string, list: Thread[]) {
  const gone = new Set<string>([rootId]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const item of list) {
      if (item.parentId && gone.has(item.parentId) && !gone.has(item.id)) {
        gone.add(item.id);
        grew = true;
      }
    }
  }
  return gone;
}
