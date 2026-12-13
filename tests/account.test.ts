import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { createFetchClient, springFetch } from '@/lib/fetchClients';
import { springAccountAdapter } from '@/domains/my/infrastructure/spring/accountAdapter';
import { springMemberAdapter } from '@/domains/my/infrastructure/spring/memberAdapter';

afterEach(() => mock.restoreAll());

const session = { token: 'test-token', accountId: '11111111-1111-4111-8111-111111111111' };
const account = {
  accountId: session.accountId,
  name: '테스트 사용자',
  phoneNumber: '01012345678',
  address: '테스트 주소 101호',
  email: 'account@example.test',
};

function respond(body: unknown, status = 200) {
  mock.method(springFetch, 'get', createFetchClient('https://api.example.test').get);
  return mock.method(globalThis, 'fetch', async () => Response.json(body, { status }));
}

test('계정 조회는 Gateway 경로와 Auth 토큰을 사용하며 개인정보를 캐시하지 않는다', async () => {
  const request = respond({ code: 200, data: { ...account, loginId: 'test-login' } });
  assert.deepEqual(await springAccountAdapter.readAccount(session), { ok: true, account });
  const [url, init] = request.mock.calls[0].arguments as unknown as [string, RequestInit];
  assert.equal(url, 'https://api.example.test/auth-service/api/auth/accounts/me');
  assert.equal(init.method, 'GET');
  assert.equal(new Headers(init.headers).get('Authorization'), 'Bearer test-token');
  assert.equal(init.cache, 'no-store');
});

test('소셜 계정의 미등록 연락처와 주소를 그대로 전달한다', async () => {
  const socialAccount = { ...account, phoneNumber: null, address: null };
  respond({ code: 200, data: socialAccount });
  assert.deepEqual(await springAccountAdapter.readAccount(session), {
    ok: true,
    account: socialAccount,
  });
});

test('잘못된 응답과 다른 계정의 개인정보는 화면으로 전달하지 않는다', async () => {
  for (const data of [
    null,
    {},
    { ...account, phoneNumber: 123 },
    { ...account, address: undefined },
    { ...account, email: '' },
    { ...account, accountId: '22222222-2222-4222-8222-222222222222' },
  ]) {
    respond({ code: 200, data });
    assert.deepEqual(await springAccountAdapter.readAccount(session), {
      ok: false,
      message: '계정 정보를 확인할 수 없습니다.',
    });
    mock.restoreAll();
  }
});

test('Auth 인증 오류와 Gateway 만료·장애 안내를 구분한다', async () => {
  for (const [body, status, message] of [
    [
      { code: 401, errorCode: 'AUTHENTICATION_REQUIRED', message: '인증이 필요합니다.' },
      401,
      '다시 로그인한 후 계정 정보를 확인해 주세요.',
    ],
    [
      { code: 'ACCESS_TOKEN_EXPIRED', message: '로그인이 만료되었습니다. 다시 로그인해 주세요.' },
      401,
      '로그인이 만료되었습니다. 다시 로그인해 주세요.',
    ],
    [
      { code: 'AUTH_SERVICE_UNAVAILABLE', message: '잠시 후 다시 시도해 주세요.' },
      503,
      '잠시 후 다시 시도해 주세요.',
    ],
  ] as const) {
    respond(body, status);
    assert.deepEqual(await springAccountAdapter.readAccount(session), { ok: false, message });
    mock.restoreAll();
  }
});

test('통신 실패 시 샘플 계정 대신 오류를 반환한다', async () => {
  mock.method(springFetch, 'get', createFetchClient('https://api.example.test').get);
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  assert.deepEqual(await springAccountAdapter.readAccount(session), {
    ok: false,
    message: '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  });
});

test('기존 Member 닉네임 저장 요청에는 계정 정보를 추가하지 않는다', async () => {
  const profile = {
    accountId: session.accountId,
    nickname: '새닉네임',
    statusMessage: '',
    profileImageUrl: '',
  };
  const request = mock.method(springFetch, 'patch', async () => ({
    success: true,
    code: 200,
    message: '',
    data: profile,
  }));
  assert.deepEqual(await springMemberAdapter.updateNickname(session, '새닉네임'), {
    ok: true,
    profile,
  });
  assert.deepEqual(request.mock.calls[0].arguments, [
    '/member-service/api/members/me',
    { nickname: '새닉네임' },
    { headers: { Authorization: 'Bearer test-token' } },
  ]);
});
