import { z } from 'zod';

export const socialLoginSchema = z.object({
  provider: z.enum(['kakao', 'google']),
  providerAccessToken: z
    .string()
    .min(1)
    .max(4096)
    .regex(/^[\x21-\x7e]+$/),
  providerAccountId: z.string().min(1).max(255),
  name: z.string().max(100).optional(),
});

export type SocialLoginInput = z.infer<typeof socialLoginSchema>;

export const socialLoginMessages = {
  SOCIAL_EMAIL_REQUIRED: '이메일 제공에 동의한 후 다시 로그인해 주세요.',
  SOCIAL_EMAIL_ALREADY_REGISTERED: '이미 가입된 이메일입니다. 기존 로그인 방법을 이용해 주세요.',
  SOCIAL_AUTHENTICATION_FAILED: '소셜 인증을 확인하지 못했습니다. 다시 로그인해 주세요.',
  SERVICE_UNAVAILABLE: '소셜 로그인에 일시적인 문제가 있습니다. 잠시 후 다시 시도해 주세요.',
};

export type SocialLoginError = keyof typeof socialLoginMessages;

export function socialLoginError(code: unknown): SocialLoginError {
  return typeof code === 'string' && Object.hasOwn(socialLoginMessages, code)
    ? (code as SocialLoginError)
    : 'SERVICE_UNAVAILABLE';
}
