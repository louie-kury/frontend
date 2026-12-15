'use client';

import { useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Link from '@/components/ui/app-link';
import type { BoardPet, BoardShare } from '@/domains/board/domain/catalog';
import { AuthorLine } from '@/components/atoms/author-line';
import { BoardPostImages } from '@/components/atoms/board-post-images';
import { ProfileMark } from '@/components/atoms/profile-mark';
import { PetIcon } from '@/components/atoms/pet-icon';
import { ConsultShareCard } from '@/components/molecules/consult-share-card';
import { Text, textClass } from '@/components/ui/type';

export type BoardCardPost = {
  id: string;
  href: string;
  authorName: string;
  authorPhoto?: string;
  category: string;
  title: string;
  body: string;
  pet?: BoardPet;
  at: string;
  edited?: boolean;
  likes: number;
  comments: number;
  mine?: boolean;
  menu?: boolean;
  images?: string[];
  share?: BoardShare;
  reply?: { authorName: string; authorPhoto?: string; body: string; at: string } | null;
};

const quiet = textClass({ size: 'caption', tone: 'muted' });
const likedClass = textClass({ size: 'caption', tone: 'accent', weight: 'medium' });

export function BoardPostCard({
  post,
  liked,
  onLike,
  onAuthor,
  onImage,
  onMore,
  onShare,
}: {
  post: BoardCardPost;
  liked: boolean;
  onLike: () => void;
  onAuthor: () => void;
  onImage: (src: string) => void;
  onMore: () => void;
  onShare: () => void;
}) {
  const [open, setOpen] = useState(false);
  const long = post.body.length > 90;
  return (
    <article className="rounded-2xl bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={onAuthor} className="min-w-0">
          <AuthorLine
            name={post.authorName}
            photo={post.authorPhoto}
            mine={post.mine}
            pet={post.pet}
          />
        </button>
        {post.menu ? (
          <button
            type="button"
            aria-label="더보기"
            onClick={onMore}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-[#8d7266]"
          >
            <MoreHorizontal size={20} aria-hidden />
          </button>
        ) : null}
      </div>
      {post.category ? (
        <Text
          as="span"
          size="caption"
          className="mt-3 inline-flex w-fit rounded-full bg-[#efe4dc] px-2 py-0.5"
        >
          {post.category}
        </Text>
      ) : null}
      <Link href={post.href} className="mt-1 block">
        <Text size="title" weight="medium">
          {post.title}
        </Text>
        {post.body ? (
          <Text className={`mt-1 break-words ${open ? '' : 'line-clamp-3'}`}>{post.body}</Text>
        ) : null}
      </Link>
      {long ? (
        <button
          type="button"
          className={`mt-1 ${quiet}`}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? '접기' : '더보기'}
        </button>
      ) : null}
      {post.share ? <ConsultShareCard share={post.share} /> : null}
      <BoardPostImages images={post.images ?? []} onOpen={onImage} />
      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          aria-pressed={liked}
          onClick={onLike}
          className={`flex items-center gap-1 ${liked ? likedClass : quiet}`}
        >
          <PetIcon name="paw" className="size-4" />
          {post.likes + (liked ? 1 : 0)}
        </button>
        <Link href={post.href} className={`flex items-center gap-1 ${quiet}`}>
          <PetIcon name="bubble" className="size-4" />
          {post.comments}
        </Link>
        <button type="button" onClick={onShare} className={`flex items-center gap-1 ${quiet}`}>
          <PetIcon name="bone" className="size-4" />
          공유
        </button>
        <Text as="span" size="caption" tone="muted" className="ml-auto shrink-0">
          {post.at}
          {post.edited ? ' · 수정됨' : ''}
        </Text>
      </div>
      {post.reply ? (
        <Link href={post.href} className="mt-3 block rounded-xl bg-[#f6f0eb] px-3 py-2">
          <span className="flex items-center gap-1.5">
            <ProfileMark src={post.reply.authorPhoto} name={post.reply.authorName} size={16} />
            <Text as="span" size="caption" weight="medium">
              {post.reply.authorName}
            </Text>
            <Text as="span" size="caption" tone="muted">
              · {post.reply.at}
            </Text>
          </span>
          <Text size="caption" className="mt-0.5 line-clamp-2">
            {post.reply.body}
          </Text>
        </Link>
      ) : null}
    </article>
  );
}

export async function shareBoardText(text: string) {
  const page = window.location.href;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ text, url: page });
      return 'shared' as const;
    } catch {
      return 'idle' as const;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${page}`);
    return 'copied' as const;
  } catch {
    return 'idle' as const;
  }
}
