import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { jsx } from 'react/jsx-runtime';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import type { AuthProvider as Provider } from '@/components/providers/AuthProvider';
import type { MyAvatar as Avatar } from '@/components/molecules/my-avatar';

const require = createRequire(import.meta.url);
const authenticatedPhoto = 'https://example.test/auth-avatar.png';
const storedPhoto = 'https://example.test/stale-avatar.png';
const savedPhoto = '/api/media/22222222-2222-4222-8222-222222222222';

function load<T>(path: string, dependencies: Record<string, unknown>): T {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = transpileModule(source, {
    compilerOptions: { module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  new Function('require', 'exports', compiled)(
    (id: string) => dependencies[id] ?? require(id),
    exports,
  );
  return exports as T;
}

const auth = load<{ AuthProvider: typeof Provider }>(
  '../src/components/providers/AuthProvider.tsx',
  {
    react: { ...React, useSyncExternalStore: () => storedPhoto },
  },
);
const { MyAvatar } = load<{ MyAvatar: typeof Avatar }>(
  '../src/components/molecules/my-avatar.tsx',
  {
    '@/components/providers/AuthProvider': auth,
  },
);

function renderAvatar(imageUrl = '', profileImageUrl = authenticatedPhoto) {
  return renderToStaticMarkup(
    jsx(auth.AuthProvider, {
      sessionKey: 'test-session',
      hasApiSession: true,
      user: { name: '김길동', email: 'test@example.test', profileImageUrl },
      children: React.createElement(MyAvatar, { name: '김길동', imageUrl }),
    }),
  );
}

test('저장한 회원 사진이 비어 있으면 오래된 세션 사진 대신 로그인 사진을 표시한다', () => {
  const html = renderAvatar();
  assert.match(html, /src="https:\/\/example\.test\/auth-avatar\.png"/);
  assert.ok(!html.includes(storedPhoto));
});

test('저장한 회원 사진이 있으면 로그인 사진보다 우선한다', () => {
  const html = renderAvatar(savedPhoto);
  assert.ok(html.includes(`src="${savedPhoto}"`));
  assert.ok(!html.includes(authenticatedPhoto));
});

test('회원 사진과 로그인 사진이 모두 없으면 이니셜을 표시한다', () => {
  const html = renderAvatar('', '');
  assert.match(html, />김<\/span>/);
  assert.ok(!html.includes('<img'));
});

test('선택한 사진을 불러오지 못하면 이니셜을 표시한다', () => {
  let failedSrc = '';
  const { MyAvatar } = load<{ MyAvatar: typeof Avatar }>(
    '../src/components/molecules/my-avatar.tsx',
    {
      react: {
        useState: () => [
          failedSrc,
          (src: string) => {
            failedSrc = src;
          },
        ],
      },
      '@/components/providers/AuthProvider': {
        useAuth: () => ({ authenticatedProfileImageUrl: authenticatedPhoto }),
      },
    },
  );
  const render = () => MyAvatar({ name: '김길동', imageUrl: savedPhoto });
  const image = render().props.children;
  assert.equal(image.props.src, savedPhoto);
  image.props.onError();
  const html = renderToStaticMarkup(render());
  assert.match(html, />김<\/span>/);
  assert.ok(!html.includes('<img'));
});
