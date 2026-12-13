'use server';

import { cache } from 'react';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  loadCommunityCategories,
  loadCommunityFeed,
  loadCommunityPost,
  loadMyCommunityPosts,
  loadServiceNotice,
  loadServiceNotices,
  publishCommunityPost,
  removeCommunityPost,
  reviseCommunityPost,
} from '@/domains/board/application/communityPosts';
import { boardGateway } from '@/domains/board/composition';
import type { ViewerName } from '@/domains/board/domain/feed';
import { parseConsultShare } from '@/domains/board/domain/share';
import { loadProfile } from '@/domains/my/application/profilePets';
import { memberGateway } from '@/domains/my/composition';
import { uploadMedia } from '@/domains/media/application/uploadMedia';
import { mediaRegistry } from '@/domains/media/composition';
import { readApiSession } from '@/lib/apiSession';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

const currentSession = cache(readApiSession);
const currentViewer = cache(async (): Promise<ViewerName | null> => {
  const session = await currentSession();
  if (!session) return null;
  const profile = await loadProfile(memberGateway, session);
  if (!profile.ok || !profile.profile) {
    return { accountId: session.accountId, nickname: '' };
  }
  return {
    accountId: profile.profile.accountId || session.accountId,
    nickname: profile.profile.nickname,
  };
});

export async function loadCommunityPage(q?: string, page?: number) {
  if (page !== undefined && (!Number.isSafeInteger(page) || page < 0)) {
    return { ok: false as const, message: '잘못된 페이지입니다.' };
  }
  const [session, viewer] = await Promise.all([currentSession(), currentViewer()]);
  return loadCommunityFeed(boardGateway, { q, page, session }, viewer);
}

export async function loadCommunityDetail(postId: string) {
  const [session, viewer] = await Promise.all([currentSession(), currentViewer()]);
  return loadCommunityPost(boardGateway, postId, session, viewer);
}

function refreshPostCounts(postId: string) {
  revalidatePath('/community');
  revalidatePath(`/community/${postId}`);
}

export async function setCommunityPostLike(postId: string, liked: boolean, requestId: string) {
  if (!uuid.test(postId) || !uuid.test(requestId) || typeof liked !== 'boolean') {
    return { ok: false as const, message: '좋아요 요청을 확인해 주세요.' };
  }
  const session = await readApiSession();
  if (!session) return { ok: false as const, message: '로그인 후 좋아요를 누를 수 있습니다.' };
  const result = await boardGateway.setPostLike(session, postId, liked, requestId);
  if (result.ok) refreshPostCounts(postId);
  return result;
}

export async function loadWriteCategories() {
  const session = await readApiSession();
  if (!session) return { ok: true as const, items: [] };
  return loadCommunityCategories(boardGateway, session);
}

export async function loadNoticePage(q?: string) {
  return loadServiceNotices(boardGateway, { q });
}

export async function loadNoticeDetail(postId: string) {
  return loadServiceNotice(boardGateway, postId);
}

export async function loadMyPostsPage() {
  const session = await readApiSession();
  if (!session) {
    return { ok: false as const, message: '아이디로 로그인하면 내가 쓴 글을 불러옵니다.' };
  }
  const viewer = await currentViewer();
  return loadMyCommunityPosts(boardGateway, session, viewer);
}

export async function saveCommunityPost(formData: FormData) {
  const title = text(formData, 'title').slice(0, 40);
  const body = text(formData, 'body');
  const categoryId = text(formData, 'category');
  if (!title || !body || body.length > 1000) {
    redirect('/community/new?error=required');
  }
  const session = await readApiSession();
  if (!session) {
    redirect('/login?callbackUrl=/community/new');
  }
  const mediaIds = formData
    .getAll('mediaIds')
    .map((value) => String(value))
    .filter((value) => uuid.test(value));
  const files = formData
    .getAll('images')
    .filter((value): value is File => value instanceof File && value.size > 0);
  if (mediaIds.length > 5 || files.length > 5) {
    redirect('/community/new?error=image');
  }
  if (mediaIds.length === 0) {
    for (const file of files) {
      let uploaded: Awaited<ReturnType<typeof uploadMedia>>;
      try {
        uploaded = await uploadMedia(mediaRegistry, {
          usage: 'POST_ATTACHMENT',
          filename: file.name || 'image.jpg',
          contentType: file.type,
          body: new Uint8Array(await file.arrayBuffer()),
          accessToken: session.token,
        });
      } catch {
        redirect('/community/new?error=image');
      }
      if (!uploaded.ok || !uploaded.mediaId) {
        redirect('/community/new?error=image');
      }
      mediaIds.push(uploaded.mediaId);
    }
  }
  const created = await publishCommunityPost(boardGateway, session, {
    title,
    content: body,
    categoryId: uuid.test(categoryId) ? categoryId : undefined,
    mediaIds,
  });
  if (!created.ok) {
    redirect(`/community/new?error=${created.message.includes('이미지') ? 'image' : 'failed'}`);
  }
  revalidatePath('/community');
  redirect(`/community/${created.items}?notice=saved`);
}

export async function updateCommunityPost(formData: FormData) {
  const id = text(formData, 'id');
  const title = text(formData, 'title');
  const body = text(formData, 'body');
  const back = id ? `/community/${id}/edit` : '/community';
  if (!uuid.test(id) || !title || !body || body.length > 1000) {
    redirect(`${back}?error=required`);
  }
  const session = await readApiSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(back)}`);
  }
  const viewer = await currentViewer();
  const mediaIds = formData.has('mediaChanged')
    ? formData.getAll('mediaIds').map(String)
    : undefined;
  if (
    mediaIds &&
    (mediaIds.length > 5 ||
      new Set(mediaIds).size !== mediaIds.length ||
      mediaIds.some((id) => !uuid.test(id)))
  ) {
    redirect(`${back}?error=media`);
  }
  const updated = await reviseCommunityPost(
    boardGateway,
    session,
    id,
    { title, content: body, mediaIds },
    viewer,
  );
  if (!updated.ok) {
    if (mediaIds) redirect(`${back}?error=media`);
    redirect(`${back}?error=failed`);
  }
  revalidatePath('/community');
  revalidatePath(`/community/${id}`);
  redirect(`/community/${id}?notice=saved`);
}

export async function deleteCommunityPost(postId: string) {
  const session = await readApiSession();
  if (!session) {
    return { ok: false as const, message: '아이디로 로그인하면 글을 삭제할 수 있습니다.' };
  }
  const removed = await removeCommunityPost(boardGateway, session, postId);
  if (!removed.ok) return removed;
  revalidatePath('/community');
  revalidatePath(`/community/${postId}`);
  return { ok: true as const, message: '' };
}

export async function shareConsultPost(formData: FormData) {
  const share = parseConsultShare({
    symptom: text(formData, 'symptom'),
    method: text(formData, 'method'),
    date: text(formData, 'date'),
    note: text(formData, 'note'),
  });
  const back = new URLSearchParams();
  if (share) {
    back.set('symptom', share.symptom);
    back.set('method', share.method);
    back.set('date', share.date);
  }
  if (!share) {
    back.set('error', 'required');
    redirect(`/community/share?${back.toString()}`);
  }
  const session = await readApiSession();
  if (!session) {
    back.set('error', 'login');
    redirect(`/community/share?${back.toString()}`);
  }
  const content = [
    `증상: ${share.symptom}`,
    `방식: ${share.method}`,
    `날짜: ${share.date}`,
    share.note,
  ]
    .filter(Boolean)
    .join('\n');
  const created = await publishCommunityPost(boardGateway, session, {
    title: `${share.symptom} 상담 기록`.slice(0, 40),
    content,
  });
  if (!created.ok) {
    back.set('error', 'failed');
    redirect(`/community/share?${back.toString()}`);
  }
  revalidatePath('/community');
  redirect(`/community/${created.items}?notice=shared`);
}
