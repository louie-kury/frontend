import type { AuthPort } from '@/domains/auth/application/port';
import { springAuthLogin } from '@/domains/auth/infrastructure/spring/client';
import { loginAccount } from '@/domains/auth/infrastructure/spring/login-account';
import { springSocialLogin } from '@/domains/auth/infrastructure/spring/social-client';

export const springAuthAdapter: AuthPort = {
  async login(input) {
    const result = await springAuthLogin(input.email, input.password);
    if (!result.ok) return result;
    try {
      return { ok: true, user: await loginAccount(result.data) };
    } catch {
      return {
        ok: false,
        message: '로그인 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.',
      };
    }
  },
  async loginSocial(input) {
    const result = await springSocialLogin(input);
    if (!result.ok) return result;
    try {
      return { ok: true, user: await loginAccount(result.data) };
    } catch {
      return { ok: false, error: 'SERVICE_UNAVAILABLE' };
    }
  },
};
