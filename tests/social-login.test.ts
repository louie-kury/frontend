import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { createFetchClient, springFetch } from '@/lib/fetchClients';
import { socialLoginMessages } from '@/domains/auth/domain/social-login';

const { springSocialLogin } = await import('@/domains/auth/infrastructure/spring/social-client');

afterEach(() => mock.restoreAll());

const input = {
  provider: 'google' as const,
  providerAccessToken: 'provider-secret',
  providerAccountId: 'provider-account',
  name: '회원',
};

test('카카오·구글은 공급자 토큰을 서버에서 전송하고 이메일을 전달하지 않는다', async () => {
  for (const provider of ['kakao', 'google'] as const) {
    mock.method(springFetch, 'post', createFetchClient('https://gateway.example.test').post);
    const request = mock.method(globalThis, 'fetch', async () =>
      Response.json({
        code: 200,
        data: { accessToken: 'auth-access', refreshToken: 'auth-refresh' },
      }),
    );
    const result = await springSocialLogin({
      ...input,
      provider,
      ...{ email: 'untrusted@example.test' },
    });
    assert.equal(result.ok, true);
    const [url, init] = request.mock.calls[0].arguments as unknown as [string, RequestInit];
    assert.equal(url, 'https://gateway.example.test/auth-service/api/auth/social/login');
    assert.deepEqual(JSON.parse(String(init.body)), { ...input, provider });
    assert.equal(init.cache, 'no-store');
    mock.restoreAll();
  }
});

test('잘못된 공급자 입력은 Auth 호출 전에 거부한다', async () => {
  const request = mock.method(springFetch, 'post', async () => {
    throw new Error('호출 금지');
  });
  for (const providerAccessToken of ['', 'token with spaces', '토큰', 'x'.repeat(4097)]) {
    assert.deepEqual(await springSocialLogin({ ...input, providerAccessToken }), {
      ok: false,
      error: 'SOCIAL_AUTHENTICATION_FAILED',
    });
  }
  assert.equal(request.mock.callCount(), 0);
});

test('Auth 오류는 허용된 코드로 구분하고 원문·토큰을 오류 결과에 포함하지 않는다', async () => {
  for (const [code, status] of [
    ['SOCIAL_EMAIL_REQUIRED', 400],
    ['SOCIAL_EMAIL_ALREADY_REGISTERED', 409],
    ['SOCIAL_AUTHENTICATION_FAILED', 401],
    ['SERVICE_UNAVAILABLE', 503],
    ['UNKNOWN_INTERNAL_ERROR', 500],
  ] as const) {
    mock.method(springFetch, 'post', createFetchClient('https://gateway.example.test').post);
    mock.method(globalThis, 'fetch', async () =>
      Response.json({ errorCode: code, message: 'private details provider-secret' }, { status }),
    );
    const result = await springSocialLogin(input);
    assert.deepEqual(result, {
      ok: false,
      error: code in socialLoginMessages ? code : 'SERVICE_UNAVAILABLE',
    });
    mock.restoreAll();
  }
});

test('장애·잘못된 성공 응답·HTTP 실패를 로그인 성공으로 취급하지 않는다', async () => {
  mock.method(springFetch, 'post', createFetchClient('https://gateway.example.test').post);
  for (const data of [
    null,
    {},
    { accessToken: 'access' },
    { accessToken: 123, refreshToken: 'r' },
  ]) {
    const request = mock.method(globalThis, 'fetch', async () =>
      Response.json({ code: 200, data }),
    );
    assert.deepEqual(await springSocialLogin(input), { ok: false, error: 'SERVICE_UNAVAILABLE' });
    request.mock.restore();
  }
  const request = mock.method(globalThis, 'fetch', async () =>
    Response.json(
      { code: 200, data: { accessToken: 'access', refreshToken: 'refresh' } },
      { status: 503 },
    ),
  );
  assert.equal((await springSocialLogin(input)).ok, false);
  request.mock.restore();
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('private network details');
  });
  assert.deepEqual(await springSocialLogin(input), { ok: false, error: 'SERVICE_UNAVAILABLE' });
});
