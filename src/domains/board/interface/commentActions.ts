'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { CommentSort } from '@/domains/board/domain/comments';
import {
  getCommentPage,
  getPostCommentCount,
  postComment,
} from '@/domains/board/infrastructure/spring/commentAdapter';
import { readApiSession } from '@/lib/apiSession';

const pageInput = z.object({
  postId: z.string().uuid(),
  parentId: z.string().uuid().nullable(),
  page: z.number().int().nonnegative(),
  sort: z.enum(['latest', 'popular']),
});

const commentInput = z.object({
  postId: z.string().uuid(),
  body: z.string().trim().min(1),
  parentId: z.string().uuid().optional(),
  requestId: z.string().uuid(),
});

export async function loadCommunityComments(
  postId: string,
  parentId: string | null = null,
  page = 0,
  sort: CommentSort = 'latest',
) {
  if (!pageInput.safeParse({ postId, parentId, page, sort }).success) {
    return { ok: false as const, message: '댓글 요청을 확인해 주세요.' };
  }
  const session = await readApiSession();
  if (parentId && !session) {
    return { ok: false as const, message: '로그인하면 답글을 볼 수 있습니다.' };
  }
  return getCommentPage(postId, parentId, page, sort, session);
}

export async function saveCommunityComment(
  postId: string,
  body: string,
  parentId: string | undefined,
  requestId: string,
) {
  const parsed = commentInput.safeParse({ postId, body, parentId, requestId });
  if (!parsed.success) {
    return { ok: false as const, message: '댓글 내용을 확인해 주세요.' };
  }
  const session = await readApiSession();
  if (!session) {
    return { ok: false as const, message: '로그인하면 댓글을 등록할 수 있습니다.' };
  }
  const result = await postComment(postId, parsed.data.body, parentId, requestId, session);
  if (!result.ok) return result;

  revalidatePath('/community');
  return {
    ok: true as const,
    items: result.items,
    commentCount: await getPostCommentCount(postId),
  };
}
