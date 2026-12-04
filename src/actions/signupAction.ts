'use server';

import { matchApiUrl } from '@/config/apiuri';
import { springFetch } from '@/lib/fetchClients';

export type CaregiverSignupInput = {
  loginId: string;
  password: string;
  email: string;
  name: string;
  phoneNumber: string;
  nickname: string;
  address: string;
};

export async function registerCaregiver(input: CaregiverSignupInput) {
  const response = await springFetch.post(matchApiUrl.auth.signup, {
    loginId: input.loginId,
    password: input.password,
    email: input.email,
    name: input.name,
    phoneNumber: input.phoneNumber,
    gender: 'UNKNOWN',
    birthDate: '1990-01-01',
    address: input.address,
    termsAgreed: true,
    nickname: input.nickname,
    userType: 'CAREGIVER',
  });

  if (!response.success) {
    return {
      ok: false as const,
      message: response.message || '회원가입에 실패했습니다.',
    };
  }
  return { ok: true as const };
}
