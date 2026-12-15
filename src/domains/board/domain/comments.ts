export type CommunityComment = {
  id: string;
  parentId: string | null;
  authorName: string;
  authorMemberUuid?: string;
  authorPhoto?: string;
  mine: boolean;
  deleted: boolean;
  body: string;
  at: string;
  likes: number;
  likedByMe: boolean;
  replyCount: number;
  canReply: boolean;
};

export type CommentPage = {
  comments: CommunityComment[];
  nextPage: number | null;
  totalElements?: number;
};

export type CommentSort = 'latest' | 'popular';

export function withMyCommentProfile(
  page: CommentPage,
  profile: { nickname: string; profileImageUrl: string } | null,
): CommentPage {
  if (!profile) return page;
  return {
    ...page,
    comments: page.comments.map((comment) =>
      comment.mine && !comment.deleted
        ? {
            ...comment,
            authorName: profile.nickname.trim() || comment.authorName,
            authorPhoto: profile.profileImageUrl || undefined,
          }
        : comment,
    ),
  };
}

export function mergeCommentPage(current: CommentPage | undefined, page: CommentPage): CommentPage {
  const comments = new Map(current?.comments.map((comment) => [comment.id, comment]));
  for (const comment of page.comments) comments.set(comment.id, comment);
  return { ...page, comments: [...comments.values()] };
}

export function publicationNotice(page: CommentPage | null, commentId: string, sort: CommentSort) {
  if (!page) {
    return '등록 요청은 성공했지만 목록을 불러오지 못했습니다. 다시 등록하지 말고 새로고침해 주세요.';
  }
  if (page.comments.some((comment) => comment.id === commentId)) return '';
  if (sort === 'popular' && page.nextPage !== null) {
    return '댓글을 등록했습니다. 최신순에서 확인해 주세요.';
  }
  return '등록 요청은 성공했지만 목록에서 확인되지 않습니다. 다시 등록하지 말고 새로고침해 주세요.';
}
