import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { springFetch } from '@/lib/fetchClients';

const accountId = '11111111-1111-4111-8111-111111111111';
const expiresAt = Math.floor(Date.now() / 1000) + 600;
mock.module('@/lib/authToken', {
  namedExports: { verifyAuthToken: async () => ({ sub: accountId, exp: expiresAt }) },
});
const { loginAccount } = await import('@/domains/auth/infrastructure/spring/login-account');
afterEach(() => mock.restoreAll());
const tokens = { accessToken: 'AUTH_ACCESS', refreshToken: 'AUTH_REFRESH' };

test('일반·소셜 계정은 검증한 sub와 Auth 계정 이메일·이름·실제 만료로 구성한다', async () => {
  const request = mock.method(springFetch, 'get', async () => ({
    success: true,
    code: 200,
    message: '',
    data: { accountId, email: 'verified@example.test', name: 'Auth 이름' },
  }));
  const account = await loginAccount({
    ...tokens,
    email: 'untrusted@example.test',
    authUuid: 'untrusted',
  });
  assert.equal(account.id, accountId);
  assert.equal(account.email, 'verified@example.test');
  assert.equal(account.name, 'Auth 이름');
  assert.equal(account.expiresAt, expiresAt);
  assert.ok(account.expiresIn <= 600 && account.expiresIn > 0);
  const [path, options] = request.mock.calls[0].arguments as unknown as [
    string,
    { headers: Record<string, string>; cache: string },
  ];
  assert.equal(path, '/auth-service/api/auth/accounts/me');
  assert.equal(options.headers.Authorization, 'Bearer AUTH_ACCESS');
  assert.equal(options.cache, 'no-store');
});

test('잘못된 토큰 응답·계정 UUID 불일치·계정 조회 장애를 성공으로 처리하지 않는다', async () => {
  await assert.rejects(loginAccount({ accessToken: 'AUTH_ACCESS' }));
  for (const data of [
    null,
    {},
    {
      accountId: '22222222-2222-4222-8222-222222222222',
      email: 'other@example.test',
      name: '다른 계정',
    },
  ]) {
    const request = mock.method(springFetch, 'get', async () => ({
      success: true,
      code: 200,
      message: '',
      data,
    }));
    await assert.rejects(loginAccount(tokens));
    request.mock.restore();
  }
  mock.method(springFetch, 'get', async () => ({
    success: false,
    code: 503,
    message: '',
    data: null,
  }));
  await assert.rejects(loginAccount(tokens));
});
