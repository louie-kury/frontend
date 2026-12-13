export type CommunityComment = {
  id: string;
  parentId: string | null;
  authorName: string;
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
};

export type CommentSort = 'latest' | 'popular';
