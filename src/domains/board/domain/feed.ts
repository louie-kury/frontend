import { communityFeedPlaceholder, type BoardPost } from '@/domains/board/domain/catalog';

export type CommunityPostView = {
  id: string;
  authorId: string;
  authorMemberUuid: string;
  authorName: string;
  mine: boolean;
  category: string;
  categoryId: string;
  title: string;
  body: string;
  at: string;
  edited: boolean;
  likes: number;
  likedByMe: boolean | null;
  comments: number;
  images: string[];
  profileImage: string;
  petImage: string;
};

export type BoardCategoryView = {
  id: string;
  name: string;
};

export type ServiceNoticeView = {
  id: string;
  title: string;
  summary: string;
  body: string;
  author: string;
  date: string;
  edited: boolean;
  likes: number;
};

export type FeedResult<T> = { ok: true; items: T } | { ok: false; message: string };

export type ViewerName = {
  accountId: string;
  nickname: string;
};

export function withOwnNickname(
  post: CommunityPostView,
  viewer?: ViewerName | null,
): CommunityPostView {
  const nickname = viewer?.nickname.trim() ?? '';
  const accountId = viewer?.accountId.trim() ?? '';
  if (!nickname || !accountId || !post.authorId) return post;
  if (post.authorId.toLowerCase() !== accountId.toLowerCase()) return post;
  if (post.mine && post.authorName === nickname) return post;
  return { ...post, mine: true, authorName: nickname };
}

export function formatPostedAt(iso: string) {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return '';
  const diff = Date.now() - time;
  const minute = Math.round(diff / 60000);
  if (minute < 1) return '방금';
  if (minute < 60) return `${minute}분 전`;
  const hour = Math.round(minute / 60);
  if (hour < 24) return `${hour}시간 전`;
  const day = Math.round(hour / 24);
  if (day < 7) return `${day}일 전`;
  const date = new Date(time);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const dayOfMonth = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}.${month}.${dayOfMonth}`;
}

export function communityFeedImage(post: Pick<BoardPost, 'images' | 'petImage'>) {
  const cover = post.images?.map((src) => src.trim()).find(Boolean);
  if (cover) return cover;
  const pet = post.petImage?.trim() ?? '';
  return pet || communityFeedPlaceholder;
}

export function toBoardPost(view: CommunityPostView): BoardPost {
  return {
    id: view.id,
    authorId: view.authorId,
    authorName: view.authorName,
    authorMemberUuid: view.authorMemberUuid,
    mine: view.mine,
    category: view.category,
    title: view.title,
    body: view.body,
    at: view.at,
    edited: view.edited,
    likes: view.likes,
    likedByMe: view.likedByMe,
    comments: view.comments,
    images: view.images,
    profileImage: view.profileImage,
    petImage: view.petImage,
  };
}
