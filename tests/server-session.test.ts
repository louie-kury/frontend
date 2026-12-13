import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import type { AuthAccount } from '@/domains/auth/domain/model';

const rows = new Map<string, string>();
let unavailable = false;
let expiry = 0;
let clientCreations = 0;
let connectionOptions: unknown;
const fake = {
  isOpen: true,
  isReady: true,
  on() {},
  async connect() {
    this.isOpen = true;
    await new Promise((resolve) => setTimeout(resolve, 10));
    this.isReady = true;
    return this;
  },
  withCommandOptions() {
    assert.equal(this.isReady, true);
    return this;
  },
  async set(key: string, value: string, options: { EXAT: number; NX: boolean }) {
    if (unavailable) throw new Error('offline');
    assert.equal(options.NX, true);
    expiry = options.EXAT;
    rows.set(key, value);
    return 'OK';
  },
  async get(key: string) {
    if (unavailable) throw new Error('offline');
    return rows.get(key) ?? null;
  },
  async del(key: string) {
    rows.delete(key);
  },
};
mock.module('redis', {
  namedExports: {
    createClient: (options: unknown) => {
      clientCreations += 1;
      connectionOptions = options;
      return fake;
    },
  },
});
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
beforeEach(() => {
  rows.clear();
  unavailable = false;
  process.env.REDIS_HOST = 'localhost';
  process.env.REDIS_PORT = '6379';
  process.env.REDIS_PASSWORD = 'test-password-with-@:#';
});

test('Redis 호스트 누락·잘못된 포트는 연결 전에 거부한다', async () => {
  delete process.env.REDIS_HOST;
  await assert.rejects(createServerSession(account), /AUTH_SESSION_CONFIGURATION_REQUIRED/);
  process.env.REDIS_HOST = 'localhost';
  for (const port of ['', 'invalid', '0', '65536', '6379.5']) {
    process.env.REDIS_PORT = port;
    await assert.rejects(createServerSession(account), /AUTH_SESSION_CONFIGURATION_REQUIRED/);
  }
  assert.equal(clientCreations, 0);
});

test('최초 동시 요청은 진행 중인 Redis 연결을 함께 기다린다', async () => {
  delete process.env.REDIS_PORT;
  fake.isOpen = false;
  fake.isReady = false;
  const ids = await Promise.all([createServerSession(account), createServerSession(account)]);
  assert.equal(ids.length, 2);
  assert.equal(rows.size, 2);
  assert.deepEqual(connectionOptions, {
    password: 'test-password-with-@:#',
    disableOfflineQueue: true,
    socket: { host: 'localhost', port: 6379, connectTimeout: 3000, reconnectStrategy: false },
  });
});

test('세션은 난수 ID와 해시 키를 사용하며 토큰 만료를 Redis TTL로 설정한다', async () => {
  const first = await createServerSession(account);
  const second = await createServerSession(account);
  assert.match(first, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(first, second);
  assert.equal(expiry, account.expiresAt);
  assert.equal(
    [...rows.keys()].some((key) => key.includes(first)),
    false,
  );
  const stored = await readServerSession(first);
  assert.equal(stored?.accessToken, account.accessToken);
  assert.equal(stored?.refreshToken, account.refreshToken);
  assert.equal(stored?.user.id, account.id);
  await deleteServerSession(first);
  assert.equal(await readServerSession(first), null);
  assert.ok(await readServerSession(second));
});

test('누락·변조·만료·손상된 세션은 거부한다', async () => {
  for (const id of [undefined, '', '../key', 'x'.repeat(43)])
    assert.equal(await readServerSession(id), null);
  const id = await createServerSession(account);
  const key = [...rows.keys()][0];
  rows.set(key, '{invalid');
  assert.equal(await readServerSession(id), null);
  rows.set(key, JSON.stringify({ ...(await makeStored()), expiresAt: 1 }));
  assert.equal(await readServerSession(id), null);
  await assert.rejects(createServerSession({ ...account, expiresAt: 1 }));
});

async function makeStored() {
  const id = await createServerSession(account);
  return readServerSession(id);
}

test('Redis 장애는 익명 세션으로 숨기거나 기존 세션을 삭제하지 않는다', async () => {
  const id = await createServerSession(account);
  unavailable = true;
  await assert.rejects(readServerSession(id));
  await assert.rejects(createServerSession(account));
  assert.equal(rows.size, 1);
  unavailable = false;
  assert.ok(await readServerSession(id));
});
