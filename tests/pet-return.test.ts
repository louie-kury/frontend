import assert from 'node:assert/strict';
import { test } from 'node:test';
import { petFormBack, petRegisteredPath, petRegisterHref } from '@/domains/my/domain/petReturn';

test('등록을 시작한 화면으로 완료 토스트와 함께 돌아간다', () => {
  assert.equal(petRegisterHref('/consult'), '/my/pets/new?returnTo=%2Fconsult');
  assert.equal(petRegisteredPath('/consult'), '/consult?notice=registered');
  assert.equal(petRegisteredPath('/'), '/?notice=registered');
  assert.equal(petRegisteredPath('/my'), '/my?notice=registered');
  assert.equal(petRegisteredPath('/my/pets'), '/my/pets?notice=registered');
});

test('등록 폼과 외부 주소로는 돌아가지 않는다', () => {
  assert.equal(petRegisteredPath('/my/pets/new'), '/my/pets?notice=registered');
  assert.equal(petRegisteredPath('https://example.com'), '/my/pets?notice=registered');
  assert.equal(
    petFormBack('/my/pets/new', '/consult', 'name'),
    '/my/pets/new?error=name&returnTo=%2Fconsult',
  );
});
