import type { BoardPort, BoardQuery, NewPost } from '@/domains/board/application/port';
import { withOwnNickname, type ViewerName } from '@/domains/board/domain/feed';
import type { ApiSession } from '@/lib/apiSession';

export async function loadCommunityFeed(
  port: BoardPort,
  query: BoardQuery,
  viewer?: ViewerName | null,
) {
  const result = await port.listCommunity(query);
  if (!result.ok) return result;
  return { ok: true as const, items: result.items.map((item) => withOwnNickname(item, viewer)) };
}

export async function loadCommunityPost(
  port: BoardPort,
  postId: string,
  session?: ApiSession | null,
  viewer?: ViewerName | null,
) {
  const result = await port.readPost(postId, session);
  if (!result.ok || !result.items) return result;
  return { ok: true as const, items: withOwnNickname(result.items, viewer) };
}

export function loadCommunityCategories(port: BoardPort, session: ApiSession) {
  return port.listCategories(session);
}

export function publishCommunityPost(port: BoardPort, session: ApiSession, input: NewPost) {
  return port.createPost(session, input);
}

export async function reviseCommunityPost(
  port: BoardPort,
  session: ApiSession,
  postId: string,
  input: { title: string; content: string; mediaIds?: string[] },
  viewer?: ViewerName | null,
) {
  const result = await port.updatePost(session, postId, input);
  if (!result.ok) return result;
  return { ok: true as const, items: withOwnNickname(result.items, viewer) };
}

export function removeCommunityPost(port: BoardPort, session: ApiSession, postId: string) {
  return port.deletePost(session, postId);
}

export function loadServiceNotices(port: BoardPort, query: { q?: string }) {
  return port.listServiceNotices(query);
}

export function loadServiceNotice(port: BoardPort, postId: string) {
  return port.readServiceNotice(postId);
}

export async function loadMyCommunityPosts(
  port: BoardPort,
  session: ApiSession,
  viewer?: ViewerName | null,
) {
  const result = await port.listMine(session);
  if (!result.ok) return result;
  return { ok: true as const, items: result.items.map((item) => withOwnNickname(item, viewer)) };
}
