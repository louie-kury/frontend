import type { AuthPort } from '@/domains/auth/application/port';
import type { CredentialLoginInput, SocialLinkInput } from '@/domains/auth/domain/model';

export function authenticate(port: AuthPort, input: CredentialLoginInput) {
  return port.login(input);
}

export function linkSocialAccount(port: AuthPort, input: SocialLinkInput) {
  return port.linkSocialAccount(input);
}
