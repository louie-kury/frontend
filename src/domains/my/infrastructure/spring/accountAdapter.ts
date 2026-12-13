import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { AccountPort } from '@/domains/my/application/port';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const accountSchema = z.object({
  accountId: z.uuid(),
  name: z.string().trim().min(1),
  phoneNumber: z.string().nullable(),
  address: z.string().nullable(),
  email: z.string().trim().min(1),
});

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

export const springAccountAdapter: AccountPort = { readAccount };
