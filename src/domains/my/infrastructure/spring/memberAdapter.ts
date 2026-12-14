import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { MemberPort, ProfileSnapshot } from '@/domains/my/application/port';
import type { MemberChanges } from '@/domains/my/domain/profileChanges';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

type ProfileDto = {
  accountId?: string;
  handle?: string;
  nickname?: string;
  statusMessage?: string | null;
  profileImageUrl?: string | null;
  profileMedia?: unknown;
};

const profileMediaSchema = z.object({
  mediaId: z.uuid(),
  fileUrl: z.string().nullish(),
});

function displayPhotoUrl(mediaId: string, fileUrl?: string | null) {
  const given = fileUrl?.trim() ?? '';
  if (/^https?:\/\//i.test(given)) return given;
  const path = given.startsWith('/') ? given : `/media-service/api/media/${mediaId}/file`;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
  return base ? `${base}${path}` : path;
}

function bearer(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

function firstText(source: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function snapshot(dto: ProfileDto | null): ProfileSnapshot | null {
  if (!dto || typeof dto !== 'object') return null;
  const record = dto as Record<string, unknown>;
  const accountId = firstText(record, ['accountId', 'memberUuid', 'uuid']);
  const nickname = firstText(record, ['nickname', 'nickName', 'displayName']);
  if (!accountId || !nickname) return null;
  const status = record.statusMessage;
  const media = profileMediaSchema.safeParse(dto.profileMedia);
  const legacyPhoto = dto.profileImageUrl;
  return {
    accountId,
    nickname,
    statusMessage: typeof status === 'string' ? status : '',
    ...(media.success ? { profileMediaId: media.data.mediaId } : {}),
    profileImageUrl: media.success
      ? displayPhotoUrl(media.data.mediaId, media.data.fileUrl)
      : typeof legacyPhoto === 'string'
        ? legacyPhoto
        : '',
  };
}

async function readProfile(session: ApiSession) {
  const response = await springFetch.get<ProfileDto>(matchApiUrl.member.me, {
    ...bearer(session.token),
    cache: 'no-store',
  });
  if (response.code === 404) return { ok: true as const, profile: null };
  if (!response.success) {
    return { ok: false as const, message: response.message || '프로필을 불러오지 못했습니다.' };
  }
  return { ok: true as const, profile: snapshot(response.data) };
}

async function updateProfile(session: ApiSession, changes: MemberChanges) {
  // 수정 경로는 본인 handle이라 PATCH 전에 /me에서 받아 온다.
  const me = await springFetch.get<ProfileDto>(matchApiUrl.member.me, {
    ...bearer(session.token),
    cache: 'no-store',
  });
  const handle = me.success && typeof me.data?.handle === 'string' ? me.data.handle.trim() : '';
  if (!handle) {
    return {
      ok: false as const,
      message: me.message || '프로필을 저장하지 못했습니다.',
      outcomeUnknown: false,
    };
  }
  const response = await springFetch.patch<ProfileDto>(
    matchApiUrl.member.profile(handle),
    changes,
    bearer(session.token),
  );
  const profile = snapshot(response.data);
  if (
    !response.success ||
    !profile ||
    (changes.profileMediaId && profile.profileMediaId !== changes.profileMediaId)
  ) {
    return {
      ok: false as const,
      message: response.message || '프로필을 저장하지 못했습니다.',
      outcomeUnknown:
        response.code === 0 || response.code === 502 || response.code === 504 || response.success,
    };
  }
  return { ok: true as const, profile };
}

export const springMemberAdapter: MemberPort = {
  readProfile,
  updateProfile,
};
