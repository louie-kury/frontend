import 'server-only';

import { headers } from 'next/headers';

import { matchApiUrl } from '@/config/apiuri';
import { springFetch } from '@/lib/fetchClients';
import type { SpringLoginData } from '@/types/response/springApiResponseType';

function isLoginData(value: SpringLoginData | null): value is SpringLoginData {
  return Boolean(value && value.accessToken);
}

export async function springAuthLogin(loginId: string, password: string) {
  const requestHeaders = await headers();
  const response = await springFetch.post<SpringLoginData>(
    matchApiUrl.auth.login,
    {
      loginId: loginId.trim(),
      password,
    },
    {
      cache: 'no-store',
      timeout: 10_000,
      headers: {
        'X-BFF-Internal-Key': process.env.GATEWAY_BFF_INTERNAL_KEY ?? '',
        'X-Client-IP': requestHeaders.get('x-real-ip') ?? '',
      },
    },
  );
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
