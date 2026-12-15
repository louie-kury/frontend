import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { CommentPage, CommentSort, CommunityComment } from '@/domains/board/domain/comments';
import { isReportId } from '@/domains/moderation/domain/report';
import { formatPostedAt, type FeedResult } from '@/domains/board/domain/feed';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const createdCommentSchema = z.object({
  commentUuid: z.string().uuid(),
  postUuid: z.string().uuid(),
  parentCommentUuid: z.string().uuid().nullable(),
  depth: z.number().int().min(1).max(4),
  authorUuid: z.string().uuid(),
  content: z.string(),
});

const commentSchema = createdCommentSchema.extend({
  authorUuid: z.string().uuid().nullable(),
  author: z
    .object({
      memberUuid: z.string(),
      displayName: z.string().nullish(),
      nickname: z.string().nullish(),
      profileMedia: z.object({ mediaId: z.uuid() }).nullish().catch(null),
      profileImageUrl: z.string().nullish(),
    })
    .nullish(),
  content: z.string().nullable(),
  createdAt: z.string(),
  deleted: z.boolean(),
  likeCount: z.number().int().nonnegative(),
  replyCount: z.number().int().nonnegative(),
  likedByMe: z.boolean().nullish(),
  canReply: z.boolean().optional(),
});

const pageSchema = z.object({
  content: z.array(commentSchema),
  hasNext: z.boolean(),
  totalElements: z.number().int().nonnegative().optional(),
});

function toComment(
  dto: z.infer<typeof commentSchema>,
  session: ApiSession | null,
): CommunityComment {
  const author = dto.deleted ? null : dto.author;
  const authorId = dto.deleted ? null : (dto.authorUuid ?? author?.memberUuid);
  const mediaId = author?.profileMedia?.mediaId;
  return {
    id: dto.commentUuid,
    parentId: dto.parentCommentUuid,
    authorName: author?.nickname?.trim() || author?.displayName?.trim() || '',
    authorMemberUuid: author?.memberUuid && isReportId(author.memberUuid) ? author.memberUuid : '',
    authorPhoto: mediaId ? `/api/media/${mediaId}` : author?.profileImageUrl || undefined,
    mine: Boolean(authorId && authorId.toLowerCase() === session?.accountId.toLowerCase()),
    deleted: dto.deleted,
    body: dto.deleted ? '삭제된 댓글입니다.' : (dto.content ?? ''),
    at: formatPostedAt(dto.createdAt),
    likes: dto.likeCount,
    likedByMe: dto.likedByMe ?? false,
    replyCount: dto.replyCount,
    canReply: !dto.deleted && dto.depth < 4 && (dto.canReply ?? true),
  };
}

function requestOptions(session: ApiSession | null) {
  return {
    cache: 'no-store' as const,
    headers: session ? { Authorization: `Bearer ${session.token}` } : undefined,
    timeout: 8000,
  };
}

export async function getPostCommentCount(postId: string, session: ApiSession | null) {
  const response = await springFetch.get<{ commentCount?: unknown }>(
    matchApiUrl.board.post(postId),
    requestOptions(session),
  );
  const count = response.data?.commentCount;
  return response.success && typeof count === 'number' && Number.isInteger(count) && count >= 0
    ? count
    : null;
}

export async function getCommentPage(
  postId: string,
  parentId: string | null,
  page: number,
  sort: CommentSort,
  session: ApiSession | null,
): Promise<FeedResult<CommentPage>> {
  const path = parentId
    ? matchApiUrl.comment.replies(parentId)
    : matchApiUrl.comment.comments(postId);
  const response = await springFetch.get<unknown>(path, {
    ...requestOptions(session),
    params: { page, size: 20, sort: parentId ? undefined : sort },
  });
  const parsed = pageSchema.safeParse(response.data);
  const matchingPage =
    parsed.success &&
    parsed.data.content.every(
      (comment) => comment.postUuid === postId && comment.parentCommentUuid === parentId,
    );
  if (!response.success || !matchingPage) {
    return { ok: false, message: '댓글을 불러오지 못했습니다. 다시 시도해 주세요.' };
  }
  return {
    ok: true,
    items: {
      comments: parsed.data.content.map((comment) => toComment(comment, session)),
      nextPage: parsed.data.hasNext ? page + 1 : null,
      totalElements: parsed.data.totalElements,
    },
  };
}

export async function postComment(
  postId: string,
  content: string,
  parentCommentUuid: string | undefined,
  requestId: string,
  session: ApiSession,
): Promise<FeedResult<Pick<CommunityComment, 'id' | 'mine' | 'body'>>> {
  const options = requestOptions(session);
  const response = await springFetch.post<unknown>(
    matchApiUrl.comment.comments(postId),
    { content, parentCommentUuid },
    {
      ...options,
      headers: { ...options.headers, 'Idempotency-Key': requestId },
    },
  );
  if (!response.success) {
    return { ok: false, message: response.message || '댓글을 등록하지 못했습니다.' };
  }
  const parsed = createdCommentSchema.safeParse(response.data);
  if (
    !parsed.success ||
    parsed.data.postUuid !== postId ||
    parsed.data.parentCommentUuid !== (parentCommentUuid ?? null)
  ) {
    return {
      ok: false,
      message: '등록 결과를 확인하지 못했습니다. 새로고침해 댓글을 확인해 주세요.',
    };
  }
  return {
    ok: true,
    items: {
      id: parsed.data.commentUuid,
      mine: parsed.data.authorUuid === session.accountId,
      body: parsed.data.content,
    },
  };
}
