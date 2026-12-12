import type { CaregiverSignupInput } from '@/schema/signupSchema';

export type SignupResult = { ok: true } | { ok: false; message: string; code?: number | string };

export type EmailProofResult = { ok: true; proof: string } | { ok: false; message: string };

export type SignupPort = {
  checkLoginId(loginId: string): Promise<SignupResult>;
  checkNickname(nickname: string): Promise<SignupResult>;
  requestEmailCode(email: string): Promise<SignupResult>;
  verifyEmailCode(email: string, code: string): Promise<EmailProofResult>;
  register(input: CaregiverSignupInput): Promise<SignupResult>;
};
