import { matchApiUrl } from '@/config/apiuri';
import type { MemberPort, ProfileSnapshot } from '@/domains/my/application/port';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

type ProfileDto = {
  accountId?: string;
  nickname?: string;
  statusMessage?: string | null;
  profileImageUrl?: string | null;
};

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
  const photo = record.profileImageUrl;
  return {
    accountId,
    nickname,
    statusMessage: typeof status === 'string' ? status : '',
    profileImageUrl: typeof photo === 'string' ? photo : '',
  };
}

async function readProfile(session: ApiSession) {
  const response = await springFetch.get<ProfileDto>(matchApiUrl.member.me, bearer(session.token));
  if (response.code === 404) return { ok: true as const, profile: null };
  if (!response.success) {
    return { ok: false as const, message: response.message || '프로필을 불러오지 못했습니다.' };
  }
  return { ok: true as const, profile: snapshot(response.data) };
}

async function updateNickname(session: ApiSession, nickname: string) {
  const response = await springFetch.patch<ProfileDto>(
    matchApiUrl.member.me,
    { nickname },
    bearer(session.token),
  );
  const profile = snapshot(response.data);
  if (!response.success || !profile) {
    return { ok: false as const, message: response.message || '닉네임을 저장하지 못했습니다.' };
  }
  return { ok: true as const, profile };
}

export const springMemberAdapter: MemberPort = {
  readProfile,
  updateNickname,
};
