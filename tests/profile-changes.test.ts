import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changedProfile, profileChangesSchema } from '@/domains/my/domain/profileChanges';
import { saveProfileChanges } from '@/domains/my/application/saveProfileChanges';
import type { AccountPort, MemberPort } from '@/domains/my/application/port';

const session = { token: 'test-token', accountId: '11111111-1111-4111-8111-111111111111' };
const account = {
  accountId: session.accountId,
  name: '김길동',
  phoneNumber: null,
  address: null,
  email: 'test@example.test',
};
const profile = {
  accountId: session.accountId,
  nickname: '새닉네임',
  statusMessage: '',
  profileImageUrl: '',
};
const baseline = { name: account.name, phoneNumber: '', address: '', nickname: '기존닉네임' };

function ports(fail: 'account' | 'nickname' | null = null) {
  const calls: string[] = [];
  const accounts: AccountPort = {
    readAccount: async () => ({ ok: true, account }),
    updateAccount: async (_session, changes) => {
      calls.push('account');
      return fail === 'account'
        ? { ok: false, message: '계정 장애' }
        : { ok: true, account: { ...account, ...changes } };
    },
  };
  const members: MemberPort = {
    readProfile: async () => ({ ok: true, profile }),
    updateNickname: async () => {
      calls.push('nickname');
      return fail === 'nickname' ? { ok: false, message: '닉네임 장애' } : { ok: true, profile };
    },
  };
  return { accounts, members, calls };
}

test('미변경·정규화만 달라진 성명과 미등록 빈 값은 전송하지 않는다', async () => {
  const input = changedProfile({ ...baseline, name: '\u0085\u001c김길동\u00a0' }, baseline);
  assert.deepEqual(input, { account: {} });
  const { accounts, members, calls } = ports();
  const result = await saveProfileChanges(accounts, members, session, input);
  assert.equal(result.message, '변경된 정보가 없습니다.');
  assert.deepEqual(calls, []);
});

test('소셜 계정의 미등록 값 입력과 주소 원문·Unicode 코드 포인트 길이를 보존한다', () => {
  const input = changedProfile(
    { ...baseline, phoneNumber: '01012345678', address: ' 주소 101호 ' },
    baseline,
  );
  assert.deepEqual(input, { account: { phoneNumber: '01012345678', address: ' 주소 101호 ' } });
  const parsed = profileChangesSchema.parse({
    account: { name: ` ${'😀'.repeat(50)} `, address: '😀'.repeat(255) },
  });
  assert.equal(parsed.account.name, '😀'.repeat(50));
  assert.equal(parsed.account.address, '😀'.repeat(255));
});

test('잘못된 값과 범위 밖 필드는 모든 저장 전에 거부한다', async () => {
  for (const patch of [
    { name: '' },
    { name: null },
    { name: 1 },
    { name: '김 길동' },
    { name: '가' },
    { name: '가'.repeat(51) },
    { phoneNumber: '' },
    { phoneNumber: null },
    { phoneNumber: '010-1234-5678' },
    { phoneNumber: '０１０12345678' },
    { address: '' },
    { address: null },
    { address: '\u0085\u001c ' },
    { address: '😀'.repeat(256) },
    { email: 'changed@example.test' },
    { accountId: session.accountId },
  ]) {
    const { accounts, members, calls } = ports();
    const result = await saveProfileChanges(accounts, members, session, {
      account: patch,
      nickname: '새닉네임',
    });
    assert.equal(result.ok, false, JSON.stringify(patch));
    assert.deepEqual(calls, []);
  }
  for (const input of [
    null,
    {},
    { account: null },
    { account: {}, nickname: ' 새닉네임' },
    { account: {}, profilePublic: true },
  ]) {
    assert.equal(profileChangesSchema.safeParse(input).success, false);
  }
});

test('전체 성공은 계정 다음 닉네임 순서로 저장하고 실제 저장값을 반환한다', async () => {
  const { accounts, members, calls } = ports();
  const result = await saveProfileChanges(accounts, members, session, {
    account: { name: ' 새성명 ' },
    nickname: '새닉네임',
  });
  assert.deepEqual(calls, ['account', 'nickname']);
  assert.equal(result.ok, true);
  assert.equal(result.account?.name, '새성명');
  assert.equal(result.profile?.nickname, '새닉네임');
  assert.equal(JSON.stringify(result).includes(session.token), false);
});

test('계정 실패 시 닉네임을 호출하지 않고, 닉네임 단독 저장은 기존 API만 호출한다', async () => {
  const failed = ports('account');
  const result = await saveProfileChanges(failed.accounts, failed.members, session, {
    account: { name: '새성명' },
    nickname: '새닉네임',
  });
  assert.equal(result.ok, false);
  assert.deepEqual(failed.calls, ['account']);
  const single = ports();
  await saveProfileChanges(single.accounts, single.members, session, {
    account: {},
    nickname: '새닉네임',
  });
  assert.deepEqual(single.calls, ['nickname']);
});

test('부분 성공은 성공값을 반환하고 재시도는 미저장 닉네임만 호출한다', async () => {
  const first = ports('nickname');
  const draft = { ...baseline, name: '새성명', nickname: '새닉네임' };
  const result = await saveProfileChanges(
    first.accounts,
    first.members,
    session,
    changedProfile(draft, baseline),
  );
  assert.equal(result.ok, false);
  assert.match(result.message, /계정 정보는 저장했습니다.*닉네임 저장 실패/);
  assert.ok(result.account);
  assert.equal(result.profile, undefined);
  const nextBaseline = { ...baseline, name: result.account.name };
  const retry = ports();
  await saveProfileChanges(
    retry.accounts,
    retry.members,
    session,
    changedProfile(draft, nextBaseline),
  );
  assert.deepEqual(retry.calls, ['nickname']);
});
