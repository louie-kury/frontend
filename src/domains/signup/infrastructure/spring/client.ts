import { matchApiUrl } from '@/config/apiuri';
import { springFetch } from '@/lib/fetchClients';
import { caregiverSignupIssue, type CaregiverSignupInput } from '@/schema/signupSchema';

export async function checkSignupLoginId(loginId: string) {
  const response = await springFetch.post<{ available?: boolean }>(matchApiUrl.auth.loginIdCheck, {
    loginId: loginId.trim(),
  });
  if (!response.success || !response.data) {
    return { ok: false as const, message: response.message || '아이디를 확인하지 못했습니다.' };
  }
  if (!response.data.available) {
    return {
      ok: false as const,
      message: '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.',
    };
  }
  return { ok: true as const };
}

export async function checkSignupNickname(nickname: string) {
  const response = await springFetch.post<{ available?: boolean }>(matchApiUrl.auth.nicknameCheck, {
    nickname: nickname.trim(),
  });
  if (!response.success || typeof response.data?.available !== 'boolean') {
    return { ok: false as const, message: response.message || '닉네임을 확인하지 못했습니다.' };
  }
  if (!response.data.available) {
    return {
      ok: false as const,
      message: '이미 사용 중인 닉네임입니다. 다른 닉네임을 입력해 주세요.',
    };
  }
  return { ok: true as const };
}

export async function requestSignupEmailCode(email: string) {
  const response = await springFetch.post(matchApiUrl.auth.emailCode, { email });
  if (!response.success) {
    return { ok: false as const, message: response.message || '인증번호를 보내지 못했습니다.' };
  }
  return { ok: true as const };
}

export async function verifySignupEmailCode(email: string, code: string) {
  const response = await springFetch.post<{ emailVerificationProof?: string }>(
    matchApiUrl.auth.emailVerify,
    { email, code },
  );
  const proof = response.data?.emailVerificationProof;
  if (!response.success || !proof) {
    return { ok: false as const, message: response.message || '인증번호가 올바르지 않습니다.' };
  }
  return { ok: true as const, proof };
}

export async function registerCaregiver(input: CaregiverSignupInput) {
  const issue = caregiverSignupIssue(input);
  if (issue) {
    return { ok: false as const, message: issue };
  }
  const response = await springFetch.post(matchApiUrl.auth.signup, {
    loginId: input.loginId.trim(),
    password: input.password,
    email: input.email.trim(),
    emailVerificationProof: input.emailVerificationProof,
    name: input.name.trim(),
    phoneNumber: input.phoneNumber.trim(),
    gender: 'UNKNOWN',
    birthDate: '1990-01-01',
    address: input.address.trim().slice(0, 255),
    termsAgreed: true,
    nickname: input.nickname.trim(),
  });
  if (!response.success) {
    return {
      ok: false as const,
      message: response.message || '회원가입에 실패했습니다.',
      errorCode: response.errorCode,
    };
  }
  return { ok: true as const };
}
