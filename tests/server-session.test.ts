import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import type { AuthAccount } from '@/domains/auth/domain/model';

const { createServerSession, readServerSession, deleteServerSession } =
  await import('@/lib/serverSession');

const account: AuthAccount = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'test@example.test',
  name: '회원',
  profileImageUrl: '',
  accessToken: 'auth-access-secret',
  refreshToken: 'auth-refresh-secret',
  expiresAt: Math.floor(Date.now() / 1000) + 600,
  expiresIn: 600,
};
const sessionId = 'a'.repeat(43);
const stored = {
  accessToken: account.accessToken,
  refreshToken: account.refreshToken,
  expiresAt: account.expiresAt,
  user: { id: account.id, email: account.email, name: account.name, profileImageUrl: '' },
};

type Call = { url: string; init: RequestInit };
let calls: Call[] = [];
function respond(status: number, body?: unknown) {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body === undefined ? null : JSON.stringify(body), { status });
  }) as typeof fetch;
}

const runtimeEnv = process.env as Record<string, string | undefined>;

function setNodeEnv(value: string | undefined) {
  if (value === undefined) delete runtimeEnv.NODE_ENV;
  else runtimeEnv.NODE_ENV = value;
}

beforeEach(() => {
  calls = [];
  process.env.NEXT_PUBLIC_API_URL = 'https://gateway.example.test/';
  process.env.GATEWAY_BFF_INTERNAL_KEY = 'bff-key';
  setNodeEnv('test');
});

test('생성은 Gateway에 서버 키로 POST하고 Auth가 발급한 ID를 반환한다', async () => {
  respond(201, { code: 201, data: { sessionId, expiresAt: account.expiresAt } });
  assert.equal(await createServerSession(account), sessionId);
  const [{ url, init }] = calls;
  assert.equal(url, 'https://gateway.example.test/auth-service/api/auth/bff-sessions');
  assert.equal(init.cache, 'no-store');
  assert.equal((init.headers as Record<string, string>)['X-BFF-Internal-Key'], 'bff-key');
  assert.deepEqual(JSON.parse(init.body as string), {
    accessToken: account.accessToken,
    refreshToken: account.refreshToken,
    user: stored.user,
  });
});

test('생성 응답의 만료 불일치·잘못된 구조·실패 상태는 거부한다', async () => {
  respond(201, { code: 201, data: { sessionId, expiresAt: account.expiresAt + 1 } });
  await assert.rejects(createServerSession(account), /AUTH_SESSION_INVALID_RESPONSE/);
  respond(201, { code: 201, data: { sessionId: 'short', expiresAt: account.expiresAt } });
  await assert.rejects(createServerSession(account), /AUTH_SESSION_INVALID_RESPONSE/);
  respond(401, { code: 401 });
  await assert.rejects(createServerSession(account), /AUTH_SESSION_STORE_FAILED_401/);
  await assert.rejects(createServerSession({ ...account, expiresAt: 1 }), /AUTH_SESSION_EXPIRED/);
});

test('조회는 200만 세션, 404만 null로 처리하고 장애는 숨기지 않는다', async () => {
  respond(200, { code: 200, data: stored });
  assert.deepEqual(await readServerSession(sessionId), stored);
  respond(404, { code: 404 });
  assert.equal(await readServerSession(sessionId), null);
  for (const status of [403, 503]) {
    respond(status, { code: status });
    await assert.rejects(readServerSession(sessionId), new RegExp(`FAILED_${status}`));
  }
  respond(200, { code: 200, data: { ...stored, user: {} } });
  await assert.rejects(readServerSession(sessionId), /AUTH_SESSION_INVALID_RESPONSE/);
  globalThis.fetch = (async () => {
    throw new DOMException('timeout', 'TimeoutError');
  }) as typeof fetch;
  await assert.rejects(readServerSession(sessionId), /AUTH_SESSION_STORE_UNAVAILABLE/);
});

test('형식이 틀린 ID와 설정 누락은 호출하지 않는다', async () => {
  respond(200, { code: 200, data: stored });
  for (const id of [undefined, '', '../key', 'x'.repeat(44)])
    assert.equal(await readServerSession(id), null);
  await deleteServerSession('../key');
  assert.equal(calls.length, 0);
  delete process.env.GATEWAY_BFF_INTERNAL_KEY;
  await assert.rejects(readServerSession(sessionId), /AUTH_SESSION_CONFIGURATION_REQUIRED/);
});

test('개발 서버에 BFF 키가 없으면 이 프로세스에 세션을 보관한다', async () => {
  const previous = runtimeEnv.NODE_ENV;
  setNodeEnv('development');
  delete process.env.GATEWAY_BFF_INTERNAL_KEY;
  respond(500, { code: 500 });
  try {
    const id = await createServerSession(account);
    assert.match(id, /^[A-Za-z0-9_-]{43}$/);
    assert.equal(calls.length, 0);
    assert.deepEqual(await readServerSession(id), stored);
    await deleteServerSession(id);
    assert.equal(await readServerSession(id), null);
    assert.equal(calls.length, 0);
  } finally {
    setNodeEnv(previous);
  }
});

test('삭제는 204를 성공으로 보고 그 외 상태는 실패로 던진다', async () => {
  respond(204);
  await deleteServerSession(sessionId);
  await deleteServerSession(sessionId);
  assert.equal(
    calls[0].url,
    'https://gateway.example.test/auth-service/api/auth/bff-sessions/delete',
  );
  respond(503, { code: 503 });
  await assert.rejects(deleteServerSession(sessionId), /AUTH_SESSION_STORE_FAILED_503/);
});
