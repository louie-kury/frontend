'use server';

import { authenticate, linkSocialAccount } from '@/domains/auth/application/authenticate';
import { authGateway } from '@/domains/auth/composition';
import type { SocialLinkInput } from '@/domains/auth/domain/model';

export async function loginWithCredentials(email: string, password: string) {
  return authenticate(authGateway, { email, password });
}

export async function linkAuthSocialAccount(input: SocialLinkInput) {
  return linkSocialAccount(authGateway, input);
}
