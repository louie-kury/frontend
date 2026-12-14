'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { withMyCommentProfile, type CommentSort } from '@/domains/board/domain/comments';
import { currentSession, currentViewer } from '@/domains/board/interface/currentViewer';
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
  includeCount = false,
) {
  if (!pageInput.safeParse({ postId, parentId, page, sort }).success) {
    return { ok: false as const, message: '댓글 요청을 확인해 주세요.' };
  }
  const session = await currentSession();
  const [result, commentCount] = await Promise.all([
    getCommentPage(postId, parentId, page, sort, session),
    includeCount ? getPostCommentCount(postId, session) : undefined,
  ]);
  if (!result.ok || !result.items.comments.some((comment) => comment.mine)) {
    return { ...result, commentCount };
  }
  const viewer = await currentViewer();
  return { ...result, items: withMyCommentProfile(result.items, viewer), commentCount };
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
  revalidatePath(`/community/${postId}`);
  return { ok: true as const, commentId: result.items.id };
}
