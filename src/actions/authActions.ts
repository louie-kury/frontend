'use server';

import { springAuthAdapter } from '@/service/auth/springAuthAdapter';
import type { SocialLinkInput } from '@/service/auth/authPort';

export async function loginWithCredentials(email: string, password: string) {
  return springAuthAdapter.login({ email, password });
}

export async function linkAuthSocialAccount(input: SocialLinkInput) {
  return springAuthAdapter.linkSocialAccount(input);
}
