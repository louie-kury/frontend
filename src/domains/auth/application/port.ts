import type {
  AuthLoginResult,
  CredentialLoginInput,
  AuthAccount,
} from '@/domains/auth/domain/model';
import type { SocialLoginInput, SocialLoginError } from '@/domains/auth/domain/social-login';

export type AuthPort = {
  login(input: CredentialLoginInput): Promise<AuthLoginResult>;
  loginSocial(
    input: SocialLoginInput,
  ): Promise<{ ok: true; user: AuthAccount } | { ok: false; error: SocialLoginError }>;
};
