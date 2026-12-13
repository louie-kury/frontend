import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { isValidElement } from 'react';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import type { ProfileSaveResult } from '@/domains/my/application/saveProfileChanges';
import type { AccountSnapshot } from '@/domains/my/application/port';
import * as profileChanges from '@/domains/my/domain/profileChanges';

const require = createRequire(import.meta.url);
const compiled = transpileModule(
  readFileSync(new URL('../src/components/organisms/my-profile-form.tsx', import.meta.url), 'utf8'),
  {
    compilerOptions: { module: ModuleKind.CommonJS, jsx: JsxEmit.ReactJSX },
  },
).outputText;
const account = {
  accountId: '11111111-1111-4111-8111-111111111111',
  name: '김길동',
  phoneNumber: null,
  address: null,
  email: 'test@example.test',
};

// 기존 화면 테스트처럼 실제 TSX를 실행하고, Hook 상태와 외부 의존성만 대체한다.
function formHarness(
  save: (input: unknown) => Promise<ProfileSaveResult>,
  initialAccount: AccountSnapshot = account,
) {
  const slots: unknown[] = [];
  let cursor = 0;
  const routes: string[] = [];
  function useState<T>(initial: T) {
    const index = cursor++;
    if (!(index in slots)) slots[index] = initial;
    return [
      slots[index],
      (value: T | ((current: T) => T)) => {
        slots[index] =
          typeof value === 'function' ? (value as (current: T) => T)(slots[index] as T) : value;
      },
    ];
  }
  const output = { exports: {} as { MyProfileForm: (props: unknown) => unknown } };
  const dependencies: Record<string, unknown> = {
    '@/domains/my/domain/profileChanges': profileChanges,
    react: {
      useState,
      useTransition: () => {
        const index = cursor++;
        if (!(index in slots)) slots[index] = { active: 0 };
        const transition = slots[index] as { active: number };
        return [
          transition.active > 0,
          async (action: () => unknown) => {
            transition.active++;
            try {
              await action();
            } finally {
              transition.active--;
            }
          },
        ];
      },
      useRef: <T>(initial: T) => {
        const index = cursor++;
        if (!(index in slots)) slots[index] = { current: initial };
        return slots[index];
      },
    },
    'next/navigation': { useRouter: () => ({ push: (route: string) => routes.push(route) }) },
    '@/domains/my/interface/actions': { saveProfile: save },
    '@/domains/my/domain/catalog': { myProfile: { profilePublic: true } },
    '@/components/atoms/my-field': { myPrimaryClass: '' },
    '@/components/atoms/signup-text-input': { signupInputClass: '' },
    '@/components/molecules/my-avatar': { MyAvatar: 'avatar' },
    '@/components/molecules/my-confirm': { MyConfirm: 'confirm' },
    '@/components/providers/AuthProvider': { useAuth: () => ({ setProfileImage: () => {} }) },
    '@/domains/media/interface/actions': {},
    '@/components/templates/my-screen': { MyScreen: 'main' },
    '@/components/ui/screen': { ScreenForm: 'form' },
    '@/components/ui/type': { Text: 'span' },
  };
  new Function('require', 'exports', compiled)(
    (id: string) => dependencies[id] ?? require(id),
    output.exports,
  );
  function render() {
    cursor = 0;
    return output.exports.MyProfileForm({ account: initialAccount, nickname: '기존닉네임' });
  }
  function find(
    predicate: (type: unknown, props: Record<string, unknown>) => boolean,
    root = render(),
  ) {
    let found: Record<string, unknown> | undefined;
    function visit(node: unknown) {
      if (Array.isArray(node)) {
        node.forEach(visit);
        return;
      }
      if (!isValidElement<Record<string, unknown>>(node)) return;
      if (predicate(node.type, node.props)) found = node.props;
      visit(node.props.children);
      visit(node.props.footer);
    }
    visit(root);
    assert.ok(found);
    return found;
  }
  return {
    routes,
    field: (name: string) => find((_type, props) => props.name === name),
    message: () => find((_type, props) => props.id === 'profile-save-message').children,
    footerMessage: () =>
      find(
        (_type, props) => props.id === 'profile-save-message',
        find((type) => type === 'main').footer,
      ).children,
    confirmationOpen: () => find((type) => type === 'confirm').open,
    pressSave() {
      const handler = find((type) => type === 'button', find((type) => type === 'main').footer)
        .onClick as () => void;
      handler();
    },
    disabled: () => find((type) => type === 'fieldset').disabled,
    change(name: string, value: string) {
      const handler = this.field(name).onChange as (event: { target: { value: string } }) => void;
      handler({ target: { value } });
    },
    submit() {
      const handler = find((type) => type === 'form').onSubmit as (event: {
        preventDefault: () => void;
      }) => Promise<void>;
      return handler({ preventDefault() {} });
    },
  };
}

test('빈 값과 12자리 연락처는 저장 버튼을 누르면 확인창 대신 고정 푸터에 오류를 표시한다', () => {
  const registered = { ...account, phoneNumber: '01012345678', address: '기존 주소' };
  for (const [field, value, expected] of [
    ['name', '', /성명/],
    ['nickname', '', /닉네임/],
    ['phoneNumber', '', /숫자 11자리/],
    ['address', '', /주소/],
    ['phoneNumber', '010123456789', /숫자 11자리/],
  ] as const) {
    const form = formHarness(async () => {
      throw new Error('잘못된 입력은 저장하지 않습니다.');
    }, registered);
    form.change(field, value);
    form.pressSave();
    assert.match(String(form.footerMessage()), expected);
    assert.equal(form.confirmationOpen(), false);
    assert.equal(form.field(field).value, value);
  }
});

test('입력을 고치면 이전 안내를 지우고 저장 확인창을 연다', () => {
  const form = formHarness(async () => {
    throw new Error('확인 전에는 저장하지 않습니다.');
  });
  form.change('phoneNumber', '010123456789');
  form.pressSave();
  assert.match(String(form.footerMessage()), /숫자 11자리/);
  form.change('phoneNumber', '01012345678');
  form.pressSave();
  assert.equal(form.footerMessage(), '');
  assert.equal(form.confirmationOpen(), true);
});

test('화면은 변경 없음·입력 오류에서 서버를 호출하지 않고 입력을 유지한다', async () => {
  const form = formHarness(async () => {
    throw new Error('호출하면 안 됩니다.');
  });
  await form.submit();
  assert.equal(form.message(), '변경된 정보가 없습니다.');
  form.change('phoneNumber', '010-1234-5678');
  await form.submit();
  assert.match(String(form.message()), /숫자 11자리/);
  assert.equal(form.field('phoneNumber').value, '010-1234-5678');
});

test('화면은 중복 제출을 막고 부분 성공 후 실패 입력만 재전송한다', async () => {
  const calls: unknown[] = [];
  let complete!: (result: ProfileSaveResult) => void;
  const form = formHarness(async (input) => {
    calls.push(input);
    if (calls.length === 1)
      return new Promise((resolve) => {
        complete = resolve;
      });
    return {
      ok: true,
      message: '저장 완료',
      profile: {
        accountId: account.accountId,
        nickname: '새닉네임',
        statusMessage: '',
        profileImageUrl: '',
      },
    };
  });
  form.change('name', ' 새성명 ');
  form.change('nickname', '새닉네임');
  const saving = form.submit();
  assert.equal(form.disabled(), true);
  await form.submit();
  assert.equal(calls.length, 1);
  assert.equal(form.disabled(), true);
  form.change('name', '저장 중 새 성명');
  form.change('nickname', '대기중닉네임');
  form.change('phoneNumber', '01099998888');
  form.change('address', '저장 중 새 주소');
  assert.equal(form.field('name').value, ' 새성명 ');
  assert.equal(form.field('nickname').value, '새닉네임');
  assert.equal(form.field('phoneNumber').value, '');
  assert.equal(form.field('address').value, '');
  complete({
    ok: false,
    message: '계정 정보는 저장했습니다. 닉네임 저장 실패',
    account: { ...account, name: '새성명' },
  });
  await saving;
  assert.equal(form.disabled(), false);
  assert.equal(form.field('name').value, '새성명');
  assert.equal(form.field('nickname').value, '새닉네임');
  assert.deepEqual(form.routes, []);
  await form.submit();
  assert.deepEqual(calls[1], { account: {}, nickname: '새닉네임' });
  assert.deepEqual(form.routes, ['/my/profile?notice=saved']);
});

test('예상하지 못한 요청 실패에도 편집값을 유지하고 재조회를 안내한다', async () => {
  const form = formHarness(async () => {
    throw new Error('offline');
  });
  form.change('address', '새 주소');
  await form.submit();
  assert.equal(form.field('address').value, '새 주소');
  assert.match(String(form.message()), /다시 조회/);
  assert.equal(form.disabled(), false);
});
