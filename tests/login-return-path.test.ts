import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

let savedPath: string | undefined;
mock.module('next/headers', {
  namedExports: {
    cookies: async () => ({
      get: () => (savedPath === undefined ? undefined : { value: savedPath }),
      set: () => {
        savedPath = undefined;
      },
    }),
  },
});

const { consumeReturnPath } = await import('@/lib/returnToAction');
const returnAfterLogin = consumeReturnPath;

test('쿠키가 없어도 아이디 로그인 후 댓글 화면과 알림함으로 복귀한다', async () => {
  savedPath = undefined;
  assert.equal(
    await returnAfterLogin('/community/12111111-2222-4333-8444-555555555555'),
    '/community/12111111-2222-4333-8444-555555555555',
  );
  assert.equal(await returnAfterLogin('/my/notifications'), '/my/notifications');
});

test('유효한 콜백이 쿠키보다 우선하며 쿠키는 한 번만 사용한다', async () => {
  savedPath = encodeURIComponent('/consult');
  assert.equal(await returnAfterLogin('/my/notifications?view=all'), '/my/notifications?view=all');
  assert.equal(await returnAfterLogin(), '/');
  savedPath = encodeURIComponent('/consult');
  assert.equal(await returnAfterLogin(), '/consult');
  assert.equal(await returnAfterLogin(), '/');
});

test('외부 주소와 인증 화면을 콜백으로 받으면 기존 쿠키나 홈으로 이동한다', async () => {
  for (const callbackUrl of [
    'https://example.test',
    '//example.test',
    '/\\example.test',
    '/\t/example.test',
    '/login#form',
    '/x/../signup/',
    '/%6cogin',
    '/auth/continue',
  ]) {
    savedPath = encodeURIComponent('/consult');
    assert.equal(await returnAfterLogin(callbackUrl), '/consult', callbackUrl);
    assert.equal(await returnAfterLogin(callbackUrl), '/', callbackUrl);
  }
});
