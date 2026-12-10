import { EXPIRES_IN_SECONDS } from '@/lib/accessJwt';
import type { AuthPort } from '@/domains/auth/application/port';
import type { SocialLinkInput } from '@/domains/auth/domain/model';
import { springAuthLogin } from '@/domains/auth/infrastructure/spring/client';

async function login(input: { email: string; password: string }) {
  const result = await springAuthLogin(input.email, input.password);
  if (!result.ok) {
    return result;
  }
  const data = result.data;
  const claims = accessClaims(data.accessToken);
  const loginId = data.loginId ?? (claims.loginId || input.email);
  const id = data.authUuid ?? (claims.sub || (data.userId != null ? String(data.userId) : loginId));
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

function accessClaims(accessToken: string) {
  const payload = accessToken.split('.')[1];
  if (!payload) return { sub: '', loginId: '' };
  try {
    const json = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      loginId?: unknown;
    };
    return {
      sub: typeof json.sub === 'string' ? json.sub : '',
      loginId: typeof json.loginId === 'string' ? json.loginId : '',
    };
  } catch {
    return { sub: '', loginId: '' };
  }
}

export const springAuthAdapter: AuthPort = {
  login,
  linkSocialAccount,
};
