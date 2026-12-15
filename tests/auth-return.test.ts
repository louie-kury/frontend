import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeAuthReturn } from '@/components/auth/auth-return';

test('닫기는 로그인 전에 보던 화면으로 돌아가고 인증 화면은 홈으로 보낸다', () => {
  assert.equal(safeAuthReturn('/consult'), '/consult');
  assert.equal(safeAuthReturn('/community/12?tab=1'), '/community/12?tab=1');
  assert.equal(safeAuthReturn('/login'), '/');
  assert.equal(safeAuthReturn('/find-password'), '/');
  assert.equal(safeAuthReturn('https://example.com'), '/');
  assert.equal(safeAuthReturn('//evil.example'), '/');
  assert.equal(safeAuthReturn(null), '/');
});
