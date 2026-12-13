import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { verifyAuthToken } from '@/lib/authToken';

const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = { ...(await exportJWK(publicKey)), kid: 'test-key', alg: 'RS256' };
const subject = '11111111-1111-4111-8111-111111111111';
let sequence = 0;

afterEach(() => mock.restoreAll());

function configure() {
  process.env.AUTH_JWKS_URL = `https://auth.example.test/jwks/${++sequence}`;
  process.env.AUTH_LOGIN_JWT_ISSUER = 'https://auth.example.test';
  process.env.AUTH_LOGIN_JWT_AUDIENCE = 'gateway-test';
  mock.method(globalThis, 'fetch', async () => Response.json({ keys: [jwk] }));
}

async function signed(overrides: Record<string, unknown> = {}, key = privateKey) {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({
    sub: subject,
    iat: now,
    exp: now + 600,
    iss: 'https://auth.example.test',
    aud: ['gateway-test'],
    ...overrides,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'test-key' })
    .sign(key);
}

test('실제 RS256 서명·issuer·audience를 검증한 UUID와 만료만 사용한다', async () => {
  configure();
  const claims = await verifyAuthToken(await signed());
  assert.equal(claims.sub, subject);
  assert.ok(claims.exp > Math.floor(Date.now() / 1000));
});

test('잘못된 서명·issuer·audience·UUID·만료·미래 발급 토큰을 거부한다', async () => {
  configure();
  const now = Math.floor(Date.now() / 1000);
  for (const overrides of [
    { iss: 'https://attacker.test' },
    { aud: ['other'] },
    { sub: 'google:123' },
    { exp: now - 1 },
    { iat: now + 100 },
    { exp: undefined },
  ])
    await assert.rejects(verifyAuthToken(await signed(overrides)));
  const other = await generateKeyPair('RS256');
  await assert.rejects(verifyAuthToken(await signed({}, other.privateKey)));
});

test('JWKS 장애·설정 누락이면 토큰 단순 디코딩으로 우회하지 않는다', async () => {
  configure();
  mock.restoreAll();
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  await assert.rejects(verifyAuthToken(await signed()));
  delete process.env.AUTH_LOGIN_JWT_ISSUER;
  await assert.rejects(verifyAuthToken(await signed()));
});
