import type { ApiSession } from '@/lib/apiSession';
import type {
  BoardCategoryView,
  CommunityPostView,
  FeedResult,
  ServiceNoticeView,
} from '@/domains/board/domain/feed';

export type BoardQuery = {
  q?: string;
  page?: number;
  session?: ApiSession | null;
  authorId?: string;
};

export type NewPost = {
  title: string;
  content: string;
  categoryId?: string;
  mediaIds?: string[];
};

export type BoardPort = {
  listCommunity(
    query: BoardQuery,
  ): Promise<FeedResult<CommunityPostView[]> & { nextPage?: number | null; total?: number }>;
  readPost(
    postId: string,
    session?: ApiSession | null,
  ): Promise<FeedResult<CommunityPostView | null>>;
  listCategories(session: ApiSession): Promise<FeedResult<BoardCategoryView[]>>;
  createPost(session: ApiSession, input: NewPost): Promise<FeedResult<string>>;
  updatePost(
    session: ApiSession,
    postId: string,
    input: { title: string; content: string; mediaIds?: string[] },
  ): Promise<FeedResult<CommunityPostView>>;
  deletePost(session: ApiSession, postId: string): Promise<FeedResult<null>>;
  setPostLike(
    session: ApiSession,
    postId: string,
    liked: boolean,
    requestId: string,
  ): Promise<FeedResult<null>>;
  listServiceNotices(query: { q?: string }): Promise<FeedResult<ServiceNoticeView[]>>;
  readServiceNotice(postId: string): Promise<FeedResult<ServiceNoticeView | null>>;
  listMine(session: ApiSession): Promise<FeedResult<CommunityPostView[]>>;
};
