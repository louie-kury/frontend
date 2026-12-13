import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ModuleKind, transpileModule } from 'typescript';
import type { AuthAccount } from '@/domains/auth/domain/model';
import type { SocialLoginError } from '@/domains/auth/domain/social-login';
import { socialLoginError } from '@/domains/auth/domain/social-login';

const account: AuthAccount = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'verified@example.test',
  name: '회원',
  profileImageUrl: '',
  accessToken: 'AUTH_ACCESS_SECRET',
  refreshToken: 'AUTH_REFRESH_SECRET',
  expiresAt: Math.floor(Date.now() / 1000) + 600,
  expiresIn: 600,
};
const compiled = transpileModule(
  readFileSync(new URL('../src/lib/authOptions.ts', import.meta.url), 'utf8'),
  {
    compilerOptions: { module: ModuleKind.CommonJS },
  },
).outputText;

function harness(error?: SocialLoginError, offline = false) {
  const stored = new Map<string, AuthAccount>();
  const socialInputs: unknown[] = [];
  const output = { exports: {} as { authOptions: import('next-auth').NextAuthOptions } };
  const provider = (options: unknown) => options;
  const dependencies: Record<string, unknown> = {
    'next-auth/providers/credentials': { default: provider },
    'next-auth/providers/kakao': { default: provider },
    'next-auth/providers/google': { default: provider },
    '@/domains/auth/composition': { authGateway: {} },
    '@/domains/auth/domain/social-login': { socialLoginError },
    '@/domains/auth/application/authenticate': {
      authenticate: async () => ({ ok: true, user: account }),
      authenticateSocial: async (_port: unknown, input: unknown) => {
        socialInputs.push(input);
        return error ? { ok: false, error } : { ok: true, user: account };
      },
    },
    '@/lib/serverSession': {
      createServerSession: async (user: AuthAccount) => {
        if (offline) throw new Error('private Redis connection');
        stored.set('SERVER_SESSION_ID', user);
        return 'SERVER_SESSION_ID';
      },
      readServerSession: async (id: string) => {
        const user = stored.get(id);
        return user
          ? {
              user: { id: user.id, email: user.email, name: user.name, profileImageUrl: '' },
              accessToken: user.accessToken,
              refreshToken: user.refreshToken,
              expiresAt: user.expiresAt,
            }
          : null;
      },
      deleteServerSession: async (id: string) => {
        stored.delete(id);
      },
    },
  };
  new Function('require', 'exports', compiled)((name: string) => {
    assert.ok(name in dependencies, name);
    return dependencies[name];
  }, output.exports);
  return { options: output.exports.authOptions, stored, socialInputs };
}

test('일반·소셜 로그인은 같은 서버 세션을 사용하고 브라우저 세션에서 비밀값을 제외한다', async () => {
  for (const provider of ['credentials', 'kakao', 'google']) {
    const flow = harness();
    let user = { id: 'provider-id', name: '표시 이름' };
    if (provider === 'credentials') {
      const credentials = flow.options.providers[0] as unknown as {
        authorize: (input: object) => Promise<typeof user>;
      };
      user = await credentials.authorize({ email: 'login-id', password: 'password' });
    } else {
      const result = await flow.options.callbacks!.signIn!({
        user,
        account: {
          provider,
          providerAccountId: '123',
          access_token: 'PROVIDER_SECRET',
          type: 'oauth',
        },
      });
      assert.equal(result, true);
      assert.deepEqual(flow.socialInputs, [
        {
          provider,
          providerAccountId: '123',
          providerAccessToken: 'PROVIDER_SECRET',
          name: user.name,
        },
      ]);
    }
    const jwt = await flow.options.callbacks!.jwt!({ user, token: {} } as never);
    assert.deepEqual(Object.keys(jwt).sort(), ['expiresAt', 'sessionId']);
    const session = await flow.options.callbacks!.session!({
      token: jwt,
      session: { expires: '' },
    } as never);
    assert.ok('authenticated' in session);
    assert.ok(session.user && 'id' in session.user);
    assert.equal(session.user.id, account.id);
    assert.equal(session.authenticated, true);
    for (const secret of [
      'AUTH_ACCESS_SECRET',
      'AUTH_REFRESH_SECRET',
      'PROVIDER_SECRET',
      'SERVER_SESSION_ID',
    ]) {
      assert.equal(JSON.stringify(session).includes(secret), false);
    }
    await flow.options.events!.signOut!({ token: jwt } as never);
    assert.equal(flow.stored.size, 0);
    const anonymous = await flow.options.callbacks!.session!({
      token: jwt,
      session: { expires: '' },
    } as never);
    assert.ok('authenticated' in anonymous);
    assert.equal(anonymous.authenticated, false);
  }
});

test('소셜 실패·Redis 장애에서 세션을 만들지 않고 고정 오류 코드로 돌아간다', async () => {
  for (const error of [
    'SOCIAL_EMAIL_REQUIRED',
    'SOCIAL_EMAIL_ALREADY_REGISTERED',
    'SOCIAL_AUTHENTICATION_FAILED',
    'SERVICE_UNAVAILABLE',
  ] as const) {
    const flow = harness(error);
    const result = await flow.options.callbacks!.signIn!({
      user: { id: '123' },
      account: {
        provider: 'google',
        providerAccountId: '123',
        access_token: 'secret',
        type: 'oauth',
      },
    });
    assert.equal(result, `/login?error=${error}`);
    assert.equal(flow.stored.size, 0);
  }
  const flow = harness(undefined, true);
  assert.equal(
    await flow.options.callbacks!.signIn!({
      user: { id: '123' },
      account: {
        provider: 'google',
        providerAccountId: '123',
        access_token: 'secret',
        type: 'oauth',
      },
    }),
    '/login?error=SERVICE_UNAVAILABLE',
  );
  assert.equal(flow.stored.size, 0);
});

test('이전 토큰 포함 쿠키는 재사용하지 않고 외부 복귀 URL도 거부한다', async () => {
  const { options } = harness();
  const token = await options.callbacks!.jwt!({
    token: {
      accessToken: 'old-secret',
      springAccessToken: 'old-auth',
      refreshToken: 'old-refresh',
    },
  } as never);
  assert.equal(JSON.stringify(token).includes('old-'), false);
  assert.equal(
    await options.callbacks!.redirect!({
      url: '//attacker.test',
      baseUrl: 'https://frontend.test',
    }),
    'https://frontend.test',
  );
  assert.equal(
    await options.callbacks!.redirect!({ url: '/auth/continue', baseUrl: 'https://frontend.test' }),
    'https://frontend.test/auth/continue',
  );
});
