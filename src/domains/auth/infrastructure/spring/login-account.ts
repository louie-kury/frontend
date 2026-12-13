import 'server-only';

import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { AuthAccount } from '@/domains/auth/domain/model';
import { verifyAuthToken } from '@/lib/authToken';
import { springFetch } from '@/lib/fetchClients';

export const loginTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
const accountSchema = z.object({ accountId: z.uuid(), email: z.email(), name: z.string() });

export async function loginAccount(value: unknown): Promise<AuthAccount> {
  const tokens = loginTokensSchema.parse(value);
  const claims = await verifyAuthToken(tokens.accessToken);
  const response = await springFetch.get<unknown>(matchApiUrl.auth.account, {
    headers: { Authorization: `Bearer ${tokens.accessToken}` },
    cache: 'no-store',
    timeout: 10_000,
  });
  const account = accountSchema.safeParse(response.data);
  if (!response.success || !account.success || account.data.accountId !== claims.sub) {
    throw new Error('AUTH_ACCOUNT_UNAVAILABLE');
  }
  const expiresIn = claims.exp - Math.floor(Date.now() / 1000);
  if (expiresIn <= 0) throw new Error('AUTH_TOKEN_EXPIRED');
  return {
    ...tokens,
    id: claims.sub,
    email: account.data.email,
    name: account.data.name,
    profileImageUrl: '',
    expiresIn,
    expiresAt: claims.exp,
  };
}
