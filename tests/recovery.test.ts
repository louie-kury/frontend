import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { matchApiUrl } from '@/config/apiuri';
import { passwordIssue } from '@/domains/recovery/domain/rules';
import {
  confirmPasswordReset,
  requestLoginId,
  requestPasswordResetCode,
  verifyPasswordResetCode,
} from '@/domains/recovery/infrastructure/spring/client';
import { springFetch } from '@/lib/fetchClients';

afterEach(() => mock.restoreAll());

test('아이디 찾기는 같은 안내를 성공으로 돌려준다', async () => {
  const request = mock.method(springFetch, 'post', async () => ({
    success: true,
    code: 202,
    message: '',
    data: { message: '입력한 이메일로 가입된 계정이 있으면 아이디를 보내드립니다.' },
  }));
  const result = await requestLoginId('louie@example.com');
  assert.equal(result.ok, true);
  assert.equal(result.message, '입력한 이메일로 가입된 계정이 있으면 아이디를 보내드립니다.');
  assert.deepEqual(request.mock.calls[0].arguments, [
    matchApiUrl.auth.findLoginId,
    { email: 'louie@example.com' },
  ]);
});

test('비밀번호 재설정은 인증번호 확인 뒤에 받은 토큰으로만 확정한다', async () => {
  const request = mock.method(springFetch, 'post', async (path: string) => {
    if (path === matchApiUrl.auth.passwordResetVerify) {
      return { success: true, code: 200, message: '', data: { resetToken: 'reset-token' } };
    }
    return {
      success: true,
      code: 200,
      message: '',
      data: { message: '비밀번호가 재설정되었습니다. 다시 로그인해 주세요.' },
    };
  });
  const verified = await verifyPasswordResetCode('louie12', 'louie@example.com', '123456');
  assert.deepEqual(verified, { ok: true, resetToken: 'reset-token' });
  const confirmed = await confirmPasswordReset(
    'louie12',
    'reset-token',
    'Harbor#2026',
    'Harbor#2026',
  );
  assert.equal(confirmed.ok, true);
  assert.deepEqual(request.mock.calls[1].arguments, [
    matchApiUrl.auth.passwordResetConfirm,
    { resetToken: 'reset-token', password: 'Harbor#2026', passwordConfirm: 'Harbor#2026' },
  ]);
});

test('맞지 않는 입력과 제한된 요청은 서버 안내를 그대로 보여 준다', async () => {
  assert.equal((await requestLoginId('not-an-email')).ok, false);
  assert.match((await requestPasswordResetCode('a', 'louie@example.com')).message, /4~20자/);
  assert.equal(passwordIssue('short', 'short', 'louie12'), '비밀번호는 8~64자로 입력해 주세요.');
  assert.equal(
    passwordIssue('louie12xx', 'otherpass', 'louie12'),
    '비밀번호 확인이 일치하지 않습니다.',
  );
  mock.method(springFetch, 'post', async () => ({
    success: false,
    code: 429,
    errorCode: 'RATE_LIMITED',
    message: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
    data: null,
  }));
  const limited = await requestPasswordResetCode('louie12', 'louie@example.com');
  assert.equal(limited.ok, false);
  assert.equal(limited.message, '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
});
