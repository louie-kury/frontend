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
const mediaId = '22222222-2222-4222-8222-222222222222';
const existingMediaId = '33333333-3333-4333-8333-333333333333';
const existingPhoto = '/api/media/' + existingMediaId;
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
  uploadMediaFile: (
    input: FormData,
  ) => Promise<{ ok: true; mediaId: string } | { ok: false; message: string }> = async () => {
    throw new Error('예상하지 못한 사진 업로드');
  },
  loadMyProfilePage: () => Promise<{
    ok: true;
    profile: ProfileSaveResult['profile'];
  }> = async () => {
    throw new Error('예상하지 못한 프로필 조회');
  },
) {
  const slots: unknown[] = [];
  let cursor = 0;
  const routes: string[] = [];
  const focusEvents: unknown[] = [];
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
      useEffect: () => {},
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
        if (!(index in slots))
          slots[index] = {
            current:
              initial === null
                ? {
                    querySelector(selector: string) {
                      return {
                        scrollIntoView(options: unknown) {
                          focusEvents.push(['scroll', selector, options]);
                        },
                        focus(options: unknown) {
                          focusEvents.push(['focus', selector, options]);
                        },
                      };
                    },
                  }
                : initial,
          };
        return slots[index];
      },
    },
    'next/navigation': {
      useRouter: () => ({
        push: (route: string) => routes.push(route),
        refresh: () => {},
      }),
    },
    '@/domains/my/interface/actions': { saveProfile: save, loadMyProfilePage },
    '@/domains/my/domain/catalog': { myProfile: { profilePublic: true } },
    '@/components/atoms/my-field': { myPrimaryClass: '' },
    '@/components/atoms/signup-text-input': { signupInputClass: '' },
    '@/components/molecules/my-avatar': { MyAvatar: 'avatar' },
    '@/components/providers/AuthProvider': { useAuth: () => ({ setProfileImage: () => {} }) },
    '@/components/molecules/my-confirm': { MyConfirm: 'confirm' },
    '@/domains/media/interface/actions': { uploadMediaFile },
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
    return output.exports.MyProfileForm({
      account: initialAccount,
      nickname: '기존닉네임',
      profileImageUrl: existingPhoto,
      profileMediaId: existingMediaId,
    });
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
    focusEvents,
    field: (name: string) => find((_type, props) => props.name === name),
    fieldError: (name: string) =>
      find((_type, props) => props.id === `profile-${name}-error`).children,
    help: (id: string) => find((_type, props) => props.id === id).children,
    message: () => find((_type, props) => props.id === 'profile-save-message').children,
    footerMessage: () =>
      find(
        (_type, props) => props.id === 'profile-save-message',
        find((type) => type === 'main').footer,
      ).children,
    confirmationOpen: () => find((type) => type === 'confirm').open,
    saveDisabled: () =>
      find((type) => type === 'button', find((type) => type === 'main').footer).disabled,
    pressSave() {
      const handler = find((type) => type === 'button', find((type) => type === 'main').footer)
        .onClick as () => void;
      handler();
    },
    disabled: () => find((type) => type === 'fieldset').disabled,
    avatar: () => find((type) => type === 'avatar'),
    async choosePhoto() {
      const handler = find((_type, props) => props.type === 'file').onChange as (event: {
        target: { files: File[]; value: string };
      }) => void;
      handler({
        target: {
          files: [new File(['photo'], 'photo.png', { type: 'image/png' })],
          value: 'photo.png',
        },
      });
      await new Promise<void>((resolve) => setImmediate(resolve));
    },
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

test('저장 대상 필드가 변경되면 활성화하고 원래 값으로 되돌리면 비활성화한다', () => {
  for (const [field, original, changed] of [
    ['name', account.name, '새성명'],
    ['nickname', '기존닉네임', '새닉네임'],
    ['phoneNumber', '', '01012345678'],
    ['address', '', '새 주소'],
  ] as const) {
    const form = formHarness(async () => {
      throw new Error('호출하면 안 됩니다.');
    });
    assert.equal(form.saveDisabled(), true);
    form.change(field, changed);
    assert.equal(form.saveDisabled(), false);
    form.change(field, original);
    assert.equal(form.saveDisabled(), true);
  }
});

test('성명의 앞뒤 공백과 저장 대상이 아닌 공개 설정은 저장 버튼을 활성화하지 않는다', () => {
  const form = formHarness(async () => {
    throw new Error('호출하면 안 됩니다.');
  });
  form.change('name', `\u0085 ${account.name}\u00a0`);
  assert.equal(form.saveDisabled(), true);
  const toggle = form.field('profilePublic').onChange as (event: {
    target: { checked: boolean };
  }) => void;
  toggle({ target: { checked: false } });
  assert.equal(form.field('profilePublic').checked, false);
  assert.equal(form.saveDisabled(), true);
});

test('잘못된 값도 변경이면 저장 버튼을 활성화하여 오류를 안내한다', () => {
  const form = formHarness(async () => {
    throw new Error('호출하면 안 됩니다.');
  });
  form.change('phoneNumber', '010');
  assert.equal(form.saveDisabled(), false);
  form.pressSave();
  assert.match(String(form.fieldError('phoneNumber')), /숫자 11자리/);
  assert.equal(form.confirmationOpen(), false);
});

test('빈 값과 12자리 연락처는 확인창 대신 해당 입력칸에 오류를 표시한다', () => {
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
    assert.match(String(form.fieldError(field)), expected);
    assert.equal(form.footerMessage(), '');
    assert.equal(form.field(field)['aria-invalid'], true);
    assert.ok(String(form.field(field)['aria-describedby']).includes(`profile-${field}-error`));
    assert.equal(form.confirmationOpen(), false);
    assert.equal(form.field(field).value, value);
  }
});

test('입력을 고치면 해당 오류를 즉시 해제하고 저장 확인창을 연다', () => {
  const form = formHarness(async () => {
    throw new Error('확인 전에는 저장하지 않습니다.');
  });
  form.change('phoneNumber', '010123456789');
  form.pressSave();
  assert.match(String(form.fieldError('phoneNumber')), /숫자 11자리/);
  form.change('phoneNumber', '010');
  assert.equal(form.field('phoneNumber')['aria-invalid'], true);
  form.change('phoneNumber', '01012345678');
  assert.equal(form.field('phoneNumber')['aria-invalid'], false);
  assert.equal(String(form.field('phoneNumber')['aria-describedby']).trim(), 'phone-help');
  form.pressSave();
  assert.equal(form.footerMessage(), '');
  assert.equal(form.confirmationOpen(), true);
});

test('오류가 있는 항목만 기본 안내를 숨기고 정정하면 다시 표시한다', () => {
  const registered = { ...account, phoneNumber: '01012345678', address: '기존 주소' };
  for (const [field, helpId, valid] of [
    ['name', 'name-help', '새성명'],
    ['phoneNumber', 'phone-help', '01099998888'],
    ['address', 'address-help', '새 주소'],
  ] as const) {
    const form = formHarness(async () => {
      throw new Error('호출하면 안 됩니다.');
    }, registered);
    const originalHelp = form.help(helpId);
    assert.equal(form.field(field)['aria-describedby'], helpId);
    form.change(field, '');
    form.pressSave();
    assert.throws(() => form.help(helpId), assert.AssertionError);
    assert.ok(form.fieldError(field));
    assert.equal(form.field(field)['aria-describedby'], `profile-${field}-error`);
    for (const otherHelp of ['name-help', 'phone-help', 'address-help']) {
      if (otherHelp !== helpId) assert.ok(form.help(otherHelp));
    }
    form.change(field, valid);
    assert.equal(form.help(helpId), originalHelp);
    assert.equal(form.field(field)['aria-describedby'], helpId);
    assert.equal(form.field(field)['aria-invalid'], false);
  }
});

test('화면은 변경 없음·입력 오류에서 서버를 호출하지 않고 입력을 유지한다', async () => {
  const form = formHarness(async () => {
    throw new Error('호출하면 안 됩니다.');
  });
  await form.submit();
  assert.equal(form.message(), '변경된 정보가 없습니다.');
  form.change('phoneNumber', '010-1234-5678');
  await form.submit();
  assert.match(String(form.fieldError('phoneNumber')), /숫자 11자리/);
  assert.equal(form.message(), '');
  assert.equal(form.field('phoneNumber').value, '010-1234-5678');
});

test('동시 오류를 모두 표시하고 화면 순서상 첫 입력칸을 스크롤한 뒤 포커스한다', () => {
  const form = formHarness(async () => {
    throw new Error('호출하면 안 됩니다.');
  });
  form.change('name', ' ');
  form.change('nickname', '!');
  form.change('phoneNumber', '010123456789');
  form.change('address', ' ');
  form.pressSave();
  for (const field of ['name', 'nickname', 'phoneNumber', 'address']) {
    assert.equal(form.field(field)['aria-invalid'], true);
    assert.ok(form.fieldError(field));
    assert.match(String(form.field(field).className), /aria-invalid:border/);
  }
  assert.deepEqual(form.focusEvents, [
    ['scroll', 'input[name="name"]', { block: 'center' }],
    ['focus', 'input[name="name"]', { preventScroll: true }],
  ]);
  form.change('name', '김길동');
  assert.equal(form.field('name')['aria-invalid'], false);
  assert.equal(form.field('phoneNumber')['aria-invalid'], true);
  form.focusEvents.length = 0;
  form.pressSave();
  assert.deepEqual(form.focusEvents[1], [
    'focus',
    'input[name="nickname"]',
    { preventScroll: true },
  ]);
});

test('오류를 정정한 뒤 정상 저장하며 미등록 연락처와 주소는 전송하지 않는다', async () => {
  const calls: unknown[] = [];
  const form = formHarness(async (input) => {
    calls.push(input);
    return { ok: true, message: '저장 완료', account: { ...account, name: '새성명' } };
  });
  form.change('name', '');
  form.pressSave();
  assert.equal(form.field('nickname')['aria-invalid'], false);
  assert.equal(form.field('phoneNumber')['aria-invalid'], false);
  assert.equal(form.field('address')['aria-invalid'], false);
  form.change('name', '새성명');
  form.pressSave();
  assert.equal(form.confirmationOpen(), true);
  await form.submit();
  assert.deepEqual(calls, [{ account: { name: '새성명' } }]);
  assert.deepEqual(form.routes, ['/my/profile?notice=saved']);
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
  assert.equal(form.saveDisabled(), true);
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
  assert.equal(form.saveDisabled(), false);
  assert.equal(form.field('name').value, '새성명');
  assert.equal(form.field('nickname').value, '새닉네임');
  assert.deepEqual(form.routes, []);
  assert.equal(form.footerMessage(), '계정 정보는 저장했습니다. 닉네임 저장 실패');
  await form.submit();
  assert.deepEqual(calls[1], { account: {}, nickname: '새닉네임' });
  assert.equal(form.saveDisabled(), true);
  assert.deepEqual(form.routes, ['/my/profile?notice=saved']);
});

test('인증 만료와 서버 장애는 필드 오류 없이 저장 버튼 위에 표시한다', async () => {
  for (const message of ['인증이 만료되었습니다.', '서버 장애로 저장하지 못했습니다.']) {
    const form = formHarness(async () => ({ ok: false, message }));
    form.change('name', '새성명');
    await form.submit();
    assert.equal(form.footerMessage(), message);
    assert.equal(form.field('name')['aria-invalid'], false);
    assert.deepEqual(form.routes, []);
  }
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

test('사진 업로드가 완료되면 사진만 저장할 수 있고 완료된 ID를 전송한다', async () => {
  const calls: unknown[] = [];
  let complete!: (result: { ok: true; mediaId: string }) => void;
  const form = formHarness(
    async (input) => {
      calls.push(input);
      return { ok: true, message: '저장 완료', profile: savedPhoto(mediaId) };
    },
    account,
    async (input) => {
      assert.equal(input.get('usage'), 'MEMBER_PROFILE');
      assert.ok(input.get('file') instanceof File);
      return new Promise((resolve) => {
        complete = resolve;
      });
    },
  );

  assert.equal(form.saveDisabled(), true);
  await form.choosePhoto();
  assert.equal(form.saveDisabled(), true);
  complete({ ok: true, mediaId });
  await new Promise<void>((resolve) => setImmediate(resolve));
  assert.equal(form.saveDisabled(), false);
  form.pressSave();
  assert.equal(form.confirmationOpen(), true);
  await form.submit();
  assert.deepEqual(calls, [{ account: {}, profileMediaId: mediaId }]);
  assert.deepEqual(form.routes, ['/my/profile?notice=saved']);
  assert.equal(form.saveDisabled(), true);
  await form.submit();
  assert.equal(calls.length, 1);
});

test('사진 업로드 실패 시 기존 사진을 유지하고 닉네임 저장에는 사진 ID를 보내지 않는다', async () => {
  const calls: unknown[] = [];
  const form = formHarness(
    async (input) => {
      calls.push(input);
      return { ok: true, message: '저장 완료' };
    },
    account,
    async () => ({ ok: false, message: '사진 업로드 실패' }),
  );

  const previousAvatar = form.avatar();
  assert.equal(previousAvatar.imageUrl, existingPhoto);
  await form.choosePhoto();
  assert.equal(form.saveDisabled(), true);
  assert.deepEqual(form.avatar(), previousAvatar);
  form.change('nickname', '새닉네임');
  await form.submit();
  assert.deepEqual(calls, [{ account: {}, nickname: '새닉네임' }]);
});

test('사진 저장 실패 시 성공 화면으로 이동하지 않고 재시도할 수 있다', async () => {
  const calls: unknown[] = [];
  const form = formHarness(
    async (input) => {
      calls.push(input);
      return { ok: false, message: '사진 저장 실패' };
    },
    account,
    async () => ({ ok: true, mediaId }),
  );

  await form.choosePhoto();
  await form.submit();
  assert.deepEqual(form.routes, []);
  assert.equal(form.message(), '사진 저장 실패');
  assert.equal(form.saveDisabled(), false);
  await form.submit();
  assert.deepEqual(calls, [
    { account: {}, profileMediaId: mediaId },
    { account: {}, profileMediaId: mediaId },
  ]);
});

function savedPhoto(profileMediaId: string) {
  return {
    accountId: account.accountId,
    nickname: '기존닉네임',
    statusMessage: '',
    profileImageUrl: '/api/media/' + profileMediaId,
    profileMediaId,
  };
}

test('결과 미확인 상태에서 재전송하지 않으며 다른 사진이 조회되면 서버 값을 표시한다', async () => {
  const differentId = '44444444-4444-4444-8444-444444444444';
  for (const observedId of [existingMediaId, differentId, undefined]) {
    const requests: unknown[] = [];
    const form = formHarness(
      async (input) => {
        requests.push(input);
        return {
          ok: false,
          message: '저장 결과를 확인할 수 없습니다.',
          profileOutcomeUnknown: true,
          profile: observedId ? savedPhoto(observedId) : undefined,
        };
      },
      account,
      async () => ({ ok: true, mediaId }),
    );

    await form.choosePhoto();
    await form.submit();
    assert.deepEqual(form.routes, []);
    assert.equal(form.saveDisabled(), true, observedId);
    await form.submit();
    assert.deepEqual(requests, [{ account: {}, profileMediaId: mediaId }]);
    if (observedId === differentId)
      assert.equal(form.avatar().imageUrl, '/api/media/' + differentId);
  }
});

test('저장 액션 응답이 도착하지 않아도 한 번 조회해 같은 사진이 확인되면 다시 저장하지 않는다', async () => {
  const requests: unknown[] = [];
  let reads = 0;
  const form = formHarness(
    async (input) => {
      requests.push(input);
      throw new Error('응답 유실');
    },
    account,
    async () => ({ ok: true, mediaId }),
    async () => {
      reads++;
      return { ok: true, profile: savedPhoto(mediaId) };
    },
  );

  await form.choosePhoto();
  await form.submit();
  assert.equal(reads, 1);
  assert.equal(form.saveDisabled(), true);
  assert.deepEqual(form.routes, ['/my/profile?notice=saved']);
  assert.equal(form.avatar().imageUrl, '/api/media/' + mediaId);
  await form.submit();
  assert.deepEqual(requests, [{ account: {}, profileMediaId: mediaId }]);
});
