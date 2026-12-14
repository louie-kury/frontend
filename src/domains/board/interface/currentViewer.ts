import 'server-only';
import { cache } from 'react';
import { loadProfile } from '@/domains/my/application/profilePets';
import { memberGateway } from '@/domains/my/composition';
import { readApiSession } from '@/lib/apiSession';

export const currentSession = cache(readApiSession);

// 게시글과 댓글이 같은 요청에서 조회한 본인 프로필을 공유한다.
export const currentViewer = cache(async () => {
  const session = await currentSession();
  if (!session) return null;
  const result = await loadProfile(memberGateway, session);
  const profile = result.ok ? result.profile : null;
  if (!profile || profile.accountId.toLowerCase() !== session.accountId.toLowerCase()) return null;
  return {
    accountId: session.accountId,
    nickname: profile.nickname,
    profileImageUrl: profile.profileImageUrl,
  };
});
