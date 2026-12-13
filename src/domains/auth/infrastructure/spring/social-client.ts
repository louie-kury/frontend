import 'server-only';

import { matchApiUrl } from '@/config/apiuri';
import {
  socialLoginError,
  socialLoginSchema,
  type SocialLoginInput,
} from '@/domains/auth/domain/social-login';
import { springFetch } from '@/lib/fetchClients';
import { loginTokensSchema } from '@/domains/auth/infrastructure/spring/login-account';

export async function springSocialLogin(input: SocialLoginInput) {
  const parsed = socialLoginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: 'SOCIAL_AUTHENTICATION_FAILED' as const };
  }
  const response = await springFetch.post<unknown>(matchApiUrl.auth.socialLogin, parsed.data, {
    cache: 'no-store',
    timeout: 10_000,
  });
  if (!response.success) {
    return { ok: false as const, error: socialLoginError(response.errorCode ?? response.code) };
  }
  const data = loginTokensSchema.safeParse(response.data);
  if (!data.success) {
    return { ok: false as const, error: 'SERVICE_UNAVAILABLE' as const };
  }
  return { ok: true as const, data: data.data };
}
