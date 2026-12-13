import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { ModuleKind, transpileModule } from 'typescript';

const source = readFileSync(
  new URL('../src/components/auth/signed-in-redirect.tsx', import.meta.url),
  'utf8',
);
const component = transpileModule(source, {
  compilerOptions: { module: ModuleKind.CommonJS },
}).outputText;

async function visit(path: string, hasApiSession: boolean) {
  const redirects: string[] = [];
  const exports = { SignedInRedirect: () => {} };
  const modules = new Map<string, object>([
    [
      'react',
      { useRef: (current: unknown) => ({ current }), useEffect: (effect: () => void) => effect() },
    ],
    [
      'next/navigation',
      { useRouter: () => ({ replace: (value: string) => redirects.push(value) }) },
    ],
    [
      '@/components/providers/AuthProvider',
      { useAuth: () => ({ isLoggedIn: true, hasApiSession }) },
    ],
    ['@/lib/gatewayAccess', { SESSION_REPLACED_NOTICE: 'session-replaced' }],
    ['@/lib/returnToAction', { consumeReturnPath: async () => '/' }],
  ]);
  runInNewContext(component, {
    exports,
    require: (id: string) => modules.get(id),
    URLSearchParams,
    window: { location: new URL(path, 'https://frontend.test') },
  });
  exports.SignedInRedirect();
  await Promise.resolve();
  return redirects;
}

test('백엔드 토큰이 없는 사용자가 명시적으로 아이디 로그인을 열면 폼에 머무른다', async () => {
  assert.deepEqual(await visit('/login?callbackUrl=/my/notifications', false), []);
  assert.deepEqual(await visit('/login?callbackUrl=/my/notifications', true), ['/']);
  assert.deepEqual(await visit('/login', false), ['/']);
  assert.deepEqual(await visit('/signup?callbackUrl=/my/notifications', false), ['/']);
});

test('기존 세션이 있어도 소셜 로그인 실패 안내를 건너뛰지 않는다', async () => {
  assert.deepEqual(await visit('/login?error=SOCIAL_EMAIL_REQUIRED', true), []);
});
