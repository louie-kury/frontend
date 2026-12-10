'use server';

import { authenticate, linkSocialAccount } from '@/domains/auth/application/authenticate';
import { authGateway } from '@/domains/auth/composition';
import type { SocialLinkInput } from '@/domains/auth/domain/model';
import loginSchema from '@/schema/loginSchema';

export type LoginFormState = {
  fieldError: string;
  accepted: boolean;
};

export async function loginWithCredentials(email: string, password: string) {
  return authenticate(authGateway, { email, password });
}

export async function submitLogin(
  _state: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const userId = formData.get('username');
  const password = formData.get('password');
  const parsed = loginSchema.safeParse({
    userId: typeof userId === 'string' ? userId : '',
    password: typeof password === 'string' ? password : '',
  });
  if (!parsed.success) {
    return {
      fieldError: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.',
      accepted: false,
    };
  }
  const checked = await loginWithCredentials(parsed.data.userId, parsed.data.password);
  if (!checked.ok) {
    return { fieldError: checked.message, accepted: false };
  }
  return { fieldError: '', accepted: true };
}

export async function linkAuthSocialAccount(input: SocialLinkInput) {
  return linkSocialAccount(authGateway, input);
}
