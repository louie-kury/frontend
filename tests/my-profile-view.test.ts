import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import type { AccountSnapshot, ProfileSnapshot } from '@/domains/my/application/port';
import { createElement, type ReactElement } from 'react';

const require = createRequire(import.meta.url);
const source = readFileSync(
  new URL('../src/components/organisms/my-profile-view.tsx', import.meta.url),
  'utf8',
);
// TSX 실행 도구를 추가하지 않고 실제 화면 코드를 변환하며, 주변 UI만 대체합니다.
const compiled = transpileModule(source, {
  compilerOptions: { module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX },
}).outputText;
const output = {
  exports: {} as {
    MyProfileView: (props: {
      profile: ProfileSnapshot | null;
      account: AccountSnapshot | null;
      error?: string;
      accountError?: string;
    }) => ReactElement;
  },
};
const dependencies: Record<string, unknown> = {
  'next/link': { default: 'a' },
  '@/domains/my/domain/catalog': { myProfile: { profilePublic: true } },
  '@/components/atoms/my-field': { myCardClass: '', myPrimaryClass: '' },
  '@/components/molecules/my-avatar': {
    MyAvatar: ({ imageUrl }: { imageUrl?: string }) =>
      createElement('span', { 'data-image-url': imageUrl }),
  },
  '@/components/templates/my-screen': { MyScreen: 'main' },
  '@/components/ui/type': { Text: 'span' },
};
new Function('require', 'exports', compiled)(
  (id: string) => dependencies[id] ?? require(id),
  output.exports,
);
const { MyProfileView } = output.exports;
const account: AccountSnapshot = {
  accountId: '11111111-1111-4111-8111-111111111111',
  name: '계정 성명',
  phoneNumber: '01012345678',
  address: '계정 주소 101호',
  email: 'account@example.test',
};
const profile: ProfileSnapshot = {
  accountId: account.accountId,
  nickname: '기존닉네임',
  statusMessage: '기존 상태 메시지',
  profileImageUrl: '',
};

test('Member 프로필 미등록·조회 실패에도 정상 조회한 계정 정보를 표시한다', () => {
  for (const error of ['등록된 프로필이 없습니다.', '프로필을 불러오지 못했습니다.']) {
    const html = renderToStaticMarkup(MyProfileView({ profile: null, account, error }));
    for (const value of [
      account.name,
      account.phoneNumber!,
      account.address!,
      account.email,
      error,
    ]) {
      assert.ok(html.includes(value), value);
    }
    assert.ok(html.includes('조회 불가'));
  }
});

test('계정 조회 실패에도 기존 닉네임과 상태 메시지를 표시한다', () => {
  const accountError = '계정 정보를 불러오지 못했습니다.';
  const html = renderToStaticMarkup(MyProfileView({ profile, account: null, accountError }));
  for (const value of [profile.nickname, profile.statusMessage, accountError, '조회 불가']) {
    assert.ok(html.includes(value), value);
  }
});

test('두 조회가 모두 실패하면 각각의 오류를 표시한다', () => {
  const error = '프로필을 불러오지 못했습니다.';
  const accountError = '다시 로그인한 후 계정 정보를 확인해 주세요.';
  const html = renderToStaticMarkup(
    MyProfileView({ profile: null, account: null, error, accountError }),
  );
  assert.ok(html.includes(error));
  assert.ok(html.includes(accountError));
});

test('새로 불러온 프로필의 사진 URL을 아바타에 전달한다', () => {
  const profileImageUrl = '/api/media/22222222-2222-4222-8222-222222222222';
  const html = renderToStaticMarkup(
    MyProfileView({ profile: { ...profile, profileImageUrl }, account }),
  );
  assert.ok(html.includes(`data-image-url="${profileImageUrl}"`));
});
