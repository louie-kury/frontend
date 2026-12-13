import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { AccountPort } from '@/domains/my/application/port';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';
import { accountChangesSchema, type AccountChanges } from '@/domains/my/domain/profileChanges';

const accountSchema = z.object({
  accountId: z.uuid(),
  name: z.string().trim().min(1),
  phoneNumber: z.string().nullable(),
  address: z.string().nullable(),
  email: z.string().trim().min(1),
});

const authenticationCodes = [
  'LOGIN_REQUIRED',
  'ACCESS_TOKEN_EXPIRED',
  'ACCESS_TOKEN_INVALID',
  'ACCESS_TOKEN_REVOKED',
  'SESSION_REPLACED',
  'SESSION_LOGGED_OUT',
  'SESSION_COMPROMISED',
  'SESSION_EXPIRED',
  'SESSION_INVALID',
];

async function readAccount(session: ApiSession) {
  const response = await springFetch.get<unknown>(matchApiUrl.auth.account, {
    headers: { Authorization: `Bearer ${session.token}` },
    cache: 'no-store',
  });
  if (!response.success) {
    return {
      ok: false as const,
      message:
        response.code === 401 || response.errorCode === 'AUTHENTICATION_REQUIRED'
          ? '다시 로그인한 후 계정 정보를 확인해 주세요.'
          : response.message || '계정 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.',
    };
  }
  const account = accountSchema.safeParse(response.data);
  if (!account.success || (session.accountId && account.data.accountId !== session.accountId)) {
    return { ok: false as const, message: '계정 정보를 확인할 수 없습니다.' };
  }
  return { ok: true as const, account: account.data };
}

async function updateAccount(session: ApiSession, changes: AccountChanges) {
  const parsed = accountChangesSchema.safeParse(changes);
  if (!parsed.success || !Object.keys(parsed.data).length) {
    return { ok: false as const, message: '입력한 정보를 다시 확인해 주세요.' };
  }
  const response = await springFetch.patch<unknown>(matchApiUrl.auth.account, parsed.data, {
    headers: { Authorization: `Bearer ${session.token}` },
    cache: 'no-store',
  });
  if (!response.success) {
    return {
      ok: false as const,
      message:
        response.code === 401 ||
        response.errorCode === 'AUTHENTICATION_REQUIRED' ||
        authenticationCodes.includes(String(response.code))
          ? '다시 로그인한 후 계정 정보를 수정해 주세요.'
          : response.code === 400
            ? '입력한 정보를 다시 확인해 주세요.'
            : '일시적으로 계정 정보를 수정할 수 없습니다. 잠시 후 다시 시도해 주세요.',
    };
  }
  const account = accountSchema.safeParse(response.data);
  if (!account.success || (session.accountId && account.data.accountId !== session.accountId)) {
    return {
      ok: false as const,
      message: '저장 결과를 확인할 수 없습니다. 계정 정보를 다시 조회해 주세요.',
    };
  }
  return { ok: true as const, account: account.data };
}

export const springAccountAdapter: AccountPort = { readAccount, updateAccount };
