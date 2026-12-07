import { EXPIRES_IN_SECONDS } from '@/lib/accessJwt';
import { springAuthLogin } from '@/service/spring/springAuthService';
import type { AuthPort, SocialLinkInput } from '@/service/auth/authPort';

async function login(input: { email: string; password: string }) {
  const result = await springAuthLogin(input.email, input.password);
  if (!result.ok) {
    return result;
  }
  const data = result.data;
  const loginId = data.loginId ?? input.email;
  const id = data.authUuid ?? (data.userId != null ? String(data.userId) : loginId);
  return {
    ok: true as const,
    user: {
      id,
      email: data.email ?? loginId,
      name: data.name ?? loginId,
      profileImageUrl: data.avatarUrl ?? '',
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? '',
      expiresIn: data.expiresIn ?? EXPIRES_IN_SECONDS,
      role: data.role ?? 'USER',
      platformRole: data.platformRole ?? 'USER',
      avatarUrl: data.avatarUrl ?? '',
      presenceStatus: data.presenceStatus ?? '',
      statusMessage: data.statusMessage ?? '',
      accountStatus: data.accountStatus ?? 'ACTIVE',
      companyId: data.companyId?.toString() ?? '',
    },
  };
}

function linkSocialAccount(input: SocialLinkInput) {
  return Promise.resolve({
    id: `${input.provider}:${input.providerAccountId}`,
    email: input.email ?? '',
    name: input.name ?? null,
    profileImageUrl: input.profileImageUrl ?? null,
  });
}

export const springAuthAdapter: AuthPort = {
  login,
  linkSocialAccount,
};
