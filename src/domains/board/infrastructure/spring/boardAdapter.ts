import { matchApiUrl } from '@/config/apiuri';
import type { BoardPort, BoardQuery, NewPost } from '@/domains/board/application/port';
import type {
  BoardCategoryView,
  CommunityPostView,
  ServiceNoticeView,
} from '@/domains/board/domain/feed';
import { formatPostedAt } from '@/domains/board/domain/feed';
import { listPostMedia } from '@/domains/media/infrastructure/spring/mediaAdapter';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const COMMUNITY_BOARD = '자유';
const NOTICE_BOARD = '공지사항';

type NamedBoard = { boardUuid?: string; name?: string };
type NamedCategory = { categoryUuid?: string; name?: string };
type Json = Record<string, unknown>;
type PostDto = {
  postUuid?: string;
  title?: string;
  content?: string;
  createdAt?: string;
  updatedAt?: string | null;
  likeCount?: number;
  likedByMe?: boolean | null;
  commentCount?: number;
  author?: unknown;
  category?: NamedCategory | null;
  thumbnail?: unknown;
  imageUrl?: unknown;
  mediaIds?: unknown;
  images?: unknown;
  profileMedia?: unknown;
  pet?: unknown;
  pets?: unknown;
};

const mediaUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function bag(value: unknown): Json | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as Json;
}

function mediaUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return raw;
  if (mediaUuid.test(raw)) return matchApiUrl.media.file(raw);
  return '';
}

function mediaFrom(value: unknown): string {
  const direct = mediaUrl(value);
  if (direct) return direct;
  const item = bag(value);
  if (!item) return '';
  for (const key of [
    'url',
    'imageUrl',
    'fileUrl',
    'thumbnailUrl',
    'thumbnail',
    'profileImageUrl',
    'href',
    'src',
  ]) {
    const found = mediaUrl(item[key]);
    if (found) return found;
  }
  for (const key of ['mediaId', 'profileMediaId', 'id']) {
    const found = mediaUrl(item[key]);
    if (found) return found;
  }
  return '';
}

function mediaList(value: unknown) {
  if (Array.isArray(value)) return value.map(mediaFrom).filter(Boolean);
  const one = mediaFrom(value);
  return one ? [one] : [];
}

function uniqueUrls(urls: string[]) {
  const seen = new Set<string>();
  return urls.filter((url) => {
    if (!url || seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}

function firstMedia(source: Json | null, keys: string[]) {
  if (!source) return '';
  for (const key of keys) {
    const found = mediaFrom(source[key]);
    if (found) return found;
  }
  return '';
}

function feedPictures(dto: PostDto, attached: string[]) {
  const root = bag(dto) ?? {};
  const author = bag(dto.author);
  const pet =
    bag(dto.pet) ?? (Array.isArray(dto.pets) ? bag(dto.pets[0]) : null) ?? bag(author?.pet);
  const profile = firstMedia(author, [
    'profileImageUrl',
    'profileMedia',
    'avatarUrl',
    'imageUrl',
    'thumbnail',
    'mediaId',
  ]);
  const petImage = firstMedia(pet, [
    'profileMedia',
    'profileMediaId',
    'imageUrl',
    'photoUrl',
    'photo',
    'thumbnail',
    'mediaId',
  ]);
  const rootPet = mediaFrom(root.profileMedia);
  const cover = uniqueUrls([
    ...mediaList(root.thumbnail),
    ...mediaList(root.thumbnailUrl),
    ...mediaList(root.imageUrl),
    ...mediaList(root.mediaIds),
    ...mediaList(root.images),
    ...attached,
  ]);
  return {
    cover,
    profile,
    pet: petImage || (rootPet && rootPet !== profile ? rootPet : ''),
  };
}

function bearer(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

function rows(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (
    value &&
    typeof value === 'object' &&
    Array.isArray((value as { content?: unknown }).content)
  ) {
    return (value as { content: unknown[] }).content;
  }
  return [];
}

function textOf(source: Json | null, keys: string[]) {
  if (!source) return '';
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function authorOf(dto: PostDto) {
  const raw = dto.author;
  if (typeof raw === 'string') return { id: raw.trim(), name: '' };
  const author = bag(raw);
  return {
    id: textOf(author, ['memberUuid', 'accountId', 'memberId', 'uuid']),
    name: textOf(author, ['nickname', 'nickName', 'displayName', 'name']),
  };
}

function mapPost(
  dto: PostDto,
  accountId: string,
  content = '',
  images: string[] = [],
): CommunityPostView | null {
  if (!dto.postUuid) return null;
  const pictures = feedPictures(dto, images);
  const author = authorOf(dto);
  const sameAccount = Boolean(accountId) && author.id.toLowerCase() === accountId.toLowerCase();
  return {
    id: dto.postUuid,
    authorId: author.id,
    authorMemberUuid: textOf(bag(dto.author), ['memberUuid']),
    authorName: author.name || '알 수 없는 사용자',
    mine: sameAccount,
    category: dto.category?.name ?? '',
    categoryId: dto.category?.categoryUuid ?? '',
    title: dto.title ?? '',
    body: content || dto.content || '',
    at: formatPostedAt(dto.createdAt ?? ''),
    edited: Boolean(dto.updatedAt),
    likes: dto.likeCount ?? 0,
    likedByMe: dto.likedByMe ?? null,
    comments: dto.commentCount ?? 0,
    images: pictures.cover,
    profileImage: pictures.profile,
    petImage: pictures.pet,
  };
}

function mapNotice(dto: PostDto, content = ''): ServiceNoticeView | null {
  const post = mapPost(dto, '', content);
  if (!post) return null;
  return {
    id: post.id,
    title: post.title,
    summary: post.body || post.title,
    body: post.body,
    author: post.authorName,
    date: post.at,
    edited: post.edited,
    likes: post.likes,
  };
}

async function boardId(name: string) {
  const response = await springFetch.get<NamedBoard[]>(matchApiUrl.board.boards);
  if (!response.success) {
    return { ok: false as const, message: response.message || '게시판을 불러오지 못했습니다.' };
  }
  const boards = rows(response.data).filter((item): item is NamedBoard =>
    Boolean(item && typeof item === 'object'),
  );
  const found = boards.find((item) => item.name === name && item.boardUuid);
  if (!found?.boardUuid) {
    return { ok: false as const, message: `${name} 게시판이 없습니다.` };
  }
  return { ok: true as const, boardUuid: found.boardUuid };
}

async function listPosts(boardUuid: string, query: BoardQuery) {
  const response = await springFetch.get<unknown>(matchApiUrl.board.posts, {
    ...(query.session && bearer(query.session.token)),
    params: {
      boardUuid,
      q: query.q || undefined,
      authorUuid: query.authorId || undefined,
      page: query.page ?? 0,
      size: query.page === undefined ? 50 : 10,
      sort: 'latest',
    },
  });
  if (!response.success) {
    return { ok: false as const, message: response.message || '게시글을 불러오지 못했습니다.' };
  }
  const dtos = rows(response.data).filter((item): item is PostDto =>
    Boolean(item && typeof item === 'object'),
  );
  const images = await listPostMedia(
    dtos.flatMap((item) => (item.postUuid ? [item.postUuid] : [])),
  );
  const items = dtos
    .map((item) =>
      mapPost(item, query.session?.accountId ?? '', '', images.get(item.postUuid ?? '') ?? []),
    )
    .filter((item): item is CommunityPostView => Boolean(item));
  const data = response.data;
  const meta = data && typeof data === 'object' ? data : {};
  return {
    ok: true as const,
    items,
    nextPage: 'hasNext' in meta && meta.hasNext === true ? (query.page ?? 0) + 1 : null,
    total:
      'totalElements' in meta && typeof meta.totalElements === 'number'
        ? meta.totalElements
        : undefined,
  };
}

async function listCommunity(query: BoardQuery) {
  const board = await boardId(COMMUNITY_BOARD);
  if (!board.ok) return board;
  return listPosts(board.boardUuid, query);
}

async function readPost(postId: string, session?: ApiSession | null) {
  const response = await springFetch.get<PostDto>(
    matchApiUrl.board.post(postId),
    session ? bearer(session.token) : undefined,
  );
  if (!response.success) {
    if (response.code === 404) return { ok: true as const, items: null };
    return { ok: false as const, message: response.message || '게시글을 불러오지 못했습니다.' };
  }
  if (!response.data) return { ok: true as const, items: null };
  const images = await listPostMedia([response.data.postUuid ?? '']);
  return {
    ok: true as const,
    items: mapPost(
      response.data,
      session?.accountId ?? '',
      response.data.content,
      images.get(response.data.postUuid ?? '') ?? [],
    ),
  };
}

async function listCategories(session: ApiSession) {
  const board = await boardId(COMMUNITY_BOARD);
  if (!board.ok) return board;
  const response = await springFetch.get<unknown>(
    matchApiUrl.board.boardCategories(board.boardUuid),
    bearer(session.token),
  );
  if (!response.success) {
    return { ok: false as const, message: response.message || '카테고리를 불러오지 못했습니다.' };
  }
  const items = rows(response.data)
    .map((item) => {
      const category = item as NamedCategory;
      if (!category.categoryUuid || !category.name) return null;
      return { id: category.categoryUuid, name: category.name };
    })
    .filter((item): item is BoardCategoryView => Boolean(item));
  return { ok: true as const, items };
}

async function createPost(session: ApiSession, input: NewPost) {
  const board = await boardId(COMMUNITY_BOARD);
  if (!board.ok) return board;
  const response = await springFetch.post<PostDto>(
    matchApiUrl.board.posts,
    {
      boardUuid: board.boardUuid,
      categoryUuid: input.categoryId || null,
      title: input.title,
      content: input.content,
      mediaIds: input.mediaIds?.length ? input.mediaIds : undefined,
    },
    bearer(session.token),
  );
  const id = response.data?.postUuid ?? '';
  if (!response.success || !id) {
    return { ok: false as const, message: response.message || '글을 등록하지 못했습니다.' };
  }
  return { ok: true as const, items: id };
}

async function updatePost(
  session: ApiSession,
  postId: string,
  input: { title: string; content: string; mediaIds?: string[] },
) {
  const response = await springFetch.patch<PostDto>(
    matchApiUrl.board.post(postId),
    { title: input.title, content: input.content, mediaIds: input.mediaIds },
    bearer(session.token),
  );
  const post = response.data
    ? mapPost(response.data, session.accountId, response.data.content)
    : null;
  if (!response.success || !post) {
    return { ok: false as const, message: response.message || '글을 수정하지 못했습니다.' };
  }
  return { ok: true as const, items: post };
}

async function deletePost(session: ApiSession, postId: string) {
  const response = await springFetch.delete(
    matchApiUrl.board.post(postId),
    undefined,
    bearer(session.token),
  );
  if (!response.success) {
    return { ok: false as const, message: response.message || '글을 삭제하지 못했습니다.' };
  }
  return { ok: true as const, items: null };
}

async function listServiceNotices(query: { q?: string }) {
  const board = await boardId(NOTICE_BOARD);
  if (!board.ok) return board;
  const response = await springFetch.get<unknown>(matchApiUrl.board.posts, {
    params: {
      boardUuid: board.boardUuid,
      q: query.q || undefined,
      page: 0,
      size: 50,
      sort: 'latest',
    },
  });
  if (!response.success) {
    return { ok: false as const, message: response.message || '공지를 불러오지 못했습니다.' };
  }
  const items = rows(response.data)
    .map((item) => mapNotice(item as PostDto))
    .filter((item): item is ServiceNoticeView => Boolean(item));
  return { ok: true as const, items };
}

async function readServiceNotice(postId: string) {
  const response = await springFetch.get<PostDto>(matchApiUrl.board.post(postId));
  if (!response.success) {
    if (response.code === 404) return { ok: true as const, items: null };
    return { ok: false as const, message: response.message || '공지를 불러오지 못했습니다.' };
  }
  return {
    ok: true as const,
    items: response.data ? mapNotice(response.data, response.data.content) : null,
  };
}

async function listMine(session: ApiSession) {
  if (!session.accountId) {
    return {
      ok: false as const,
      message: '계정 정보를 확인할 수 없어 내 글을 불러오지 못했습니다.',
    };
  }
  return listCommunity({ session, authorId: session.accountId });
}

export const springBoardAdapter: BoardPort = {
  async setPostLike(session, postId, liked, requestId) {
    const send = liked ? springFetch.put : springFetch.delete;
    const response = await send(matchApiUrl.board.like(postId), undefined, {
      headers: { ...bearer(session.token).headers, 'Idempotency-Key': requestId },
    });
    return response.success
      ? { ok: true, items: null }
      : { ok: false, message: response.message || '좋아요를 반영하지 못했습니다.' };
  },
  listCommunity,
  readPost,
  listCategories,
  createPost,
  updatePost,
  deletePost,
  listServiceNotices,
  readServiceNotice,
  listMine,
};
