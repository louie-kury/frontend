import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { transpileModule, ModuleKind } from 'typescript';
import type { ProfileSaveResult } from '@/domains/my/application/saveProfileChanges';

const compiled = transpileModule(
  readFileSync(new URL('../src/domains/my/interface/actions.ts', import.meta.url), 'utf8'),
  {
    compilerOptions: { module: ModuleKind.CommonJS },
  },
).outputText;
const session = { accountId: '11111111-1111-4111-8111-111111111111', token: 'server-token' };

function actionHarness(authenticated: boolean, result: ProfileSaveResult) {
  const paths: string[] = [];
  const requests: unknown[][] = [];
  const dependencies: Record<string, unknown> = {
    'next/cache': { revalidatePath: (path: string) => paths.push(path) },
    'next/navigation': {},
    '@/domains/my/application/profilePets': {},
    '@/domains/my/composition': { accountGateway: 'accounts', memberGateway: 'members' },
    '@/lib/apiSession': { readApiSession: async () => (authenticated ? session : null) },
    '@/domains/my/application/saveProfileChanges': {
      saveProfileChanges: async (...args: unknown[]) => {
        requests.push(args);
        return result;
      },
    },
  };
  const output = { exports: {} as { saveProfile: (input: unknown) => Promise<ProfileSaveResult> } };
  new Function('require', 'exports', compiled)((id: string) => {
    assert.ok(id in dependencies, id);
    return dependencies[id];
  }, output.exports);
  return { save: output.exports.saveProfile, paths, requests };
}

test('프로필 저장은 서버 세션이 없으면 API 호출과 화면 갱신을 하지 않는다', async () => {
  const action = actionHarness(false, { ok: true, message: '' });
  const result = await action.save({ account: { name: '새성명' } });
  assert.equal(result.ok, false);
  assert.match(result.message, /다시 로그인/);
  assert.deepEqual(action.requests, []);
  assert.deepEqual(action.paths, []);
});

test('부분 성공도 조회·수정·마이페이지를 갱신하고 저장한 결과를 보존한다', async () => {
  const result = {
    ok: false,
    message: '닉네임 저장 실패',
    account: {
      accountId: session.accountId,
      name: '새성명',
      phoneNumber: null,
      address: null,
      email: 'test@example.test',
    },
  };
  const action = actionHarness(true, result);
  const input = { account: { name: '새성명' }, nickname: '새닉네임' };
  assert.deepEqual(await action.save(input), result);
  assert.deepEqual(action.requests, [['accounts', 'members', session, input]]);
  assert.deepEqual(action.paths, ['/my/profile', '/my/profile/edit', '/my']);
});

test('저장 결과가 없으면 캐시를 갱신하지 않는다', async () => {
  const action = actionHarness(true, { ok: false, message: '입력 오류' });
  await action.save({ account: { name: '' } });
  assert.deepEqual(action.paths, []);
});
