import type { AuthPort } from '@/domains/auth/application/port';
import type { CredentialLoginInput } from '@/domains/auth/domain/model';
import type { SocialLoginInput } from '@/domains/auth/domain/social-login';

export function authenticate(port: AuthPort, input: CredentialLoginInput) {
  return port.login(input);
}

export function authenticateSocial(port: AuthPort, input: SocialLoginInput) {
  return port.loginSocial(input);
}
