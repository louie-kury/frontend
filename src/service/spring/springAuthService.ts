import { matchApiUrl } from '@/config/apiuri';
import { springFetch } from '@/lib/fetchClients';
import { caregiverSignupIssue, type CaregiverSignupInput } from '@/schema/signupSchema';
import type { SpringLoginData } from '@/types/response/springApiResponseType';

function isLoginData(value: SpringLoginData | null): value is SpringLoginData {
  return Boolean(value && value.accessToken);
}

export async function springAuthLogin(loginId: string, password: string) {
  const response = await springFetch.post<SpringLoginData>(matchApiUrl.auth.login, {
    loginId: loginId.trim(),
    password,
  });
  if (!response.success || !isLoginData(response.data)) {
    return {
      ok: false as const,
      message: response.message || '아이디 또는 비밀번호가 올바르지 않습니다.',
    };
  }
  return { ok: true as const, data: response.data };
}

export async function springUserGetData(accessToken: string) {
  if (!accessToken) {
    return {
      ok: false as const,
      message: '인증 정보를 찾을 수 없습니다.',
    };
  }
  const response = await springFetch.get<SpringLoginData>(matchApiUrl.auth.getUserData, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.success || !response.data) {
    return {
      ok: false as const,
      message: response.message || '사용자 정보를 조회할 수 없습니다.',
    };
  }
  return { ok: true as const, data: response.data };
}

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

export async function requestSignupEmailCode(email: string) {
  // 인증 서버는 별도 이메일 중복 API가 없고, 발송 시 409 EMAIL_ALREADY_EXISTS로 중복을 알린다.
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
    };
  }
  return { ok: true as const };
}
