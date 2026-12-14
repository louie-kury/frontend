import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';
import { createFetchClient, springFetch } from '@/lib/fetchClients';
import { matchApiUrl } from '@/config/apiuri';
import { springSignupAdapter } from '@/domains/signup/infrastructure/spring/adapter';
import { springMemberAdapter } from '@/domains/my/infrastructure/spring/memberAdapter';
import { submitSignup } from '@/domains/signup/application/submitSignup';
import type { SignupPort } from '@/domains/signup/application/port';
import { initialSignupState, type SignupFormState } from '@/domains/signup/domain/state';
import type { CaregiverSignupInput } from '@/schema/signupSchema';

afterEach(() => mock.restoreAll());

function respond(body: unknown, status = 200) {
  return mock.method(globalThis, 'fetch', async () => Response.json(body, { status }));
}

function signupPort(overrides: Partial<SignupPort> = {}): SignupPort {
  return {
    checkLoginId: async () => ({ ok: true }),
    checkNickname: async () => ({ ok: true }),
    requestEmailCode: async () => ({ ok: true }),
    verifyEmailCode: async () => ({ ok: true, proof: 'verified-proof' }),
    register: async () => ({ ok: true }),
    ...overrides,
  };
}

function posted(state: SignupFormState, intent = 'next') {
  const data = new FormData();
  for (const [key, value] of Object.entries(state)) {
    if (Array.isArray(value)) {
      value.forEach((item) => data.append(key, item));
    } else {
      data.set(key, String(value));
    }
  }
  data.set('intent', intent);
  return data;
}

test('Auth 오류 코드와 메시지를 보존한다', async () => {
  for (const details of [undefined, [{ field: 'email', message: '이메일을 확인해 주세요.' }]]) {
    respond(
      {
        code: 409,
        errorCode: 'EMAIL_ALREADY_EXISTS',
        message: '이미 사용 중인 이메일입니다.',
        details,
      },
      409,
    );
    const result = await createFetchClient('https://api.example.test').post('/signup');
    assert.equal(result.success, false);
    assert.equal(result.code, 409);
    assert.equal(result.errorCode, 'EMAIL_ALREADY_EXISTS');
    assert.equal(result.message, '이미 사용 중인 이메일입니다.');
    mock.restoreAll();
  }
});

test('Auth 형식의 404 응답에서도 기존 프로필 없음 처리를 유지한다', async () => {
  respond(
    { code: 404, errorCode: 'PROFILE_NOT_FOUND', message: '프로필을 찾을 수 없습니다.' },
    404,
  );
  mock.method(springFetch, 'get', createFetchClient('https://api.example.test').get);
  assert.deepEqual(
    await springMemberAdapter.readProfile({ token: 'test-token', accountId: 'test-account' }),
    { ok: true, profile: null },
  );
});

test('기존 성공·실패 응답 형식과 일반 데이터 응답을 유지한다', async () => {
  const bodies = [
    { code: 200, data: { available: true } },
    { status: 200, data: { available: true } },
    { success: true, code: 'OK', data: { available: true } },
    { available: true },
  ];
  for (const body of bodies) {
    respond(body);
    const result = await createFetchClient('https://api.example.test').get('/check');
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { available: true });
    mock.restoreAll();
  }
  respond({ code: 'NOT_FOUND', message: '찾을 수 없습니다.' }, 404);
  assert.equal(
    (await createFetchClient('https://api.example.test').get('/check')).code,
    'NOT_FOUND',
  );
});

test('해석할 수 없는 오류와 통신 실패는 기본 오류를 반환한다', async () => {
  respond({ unexpected: true }, 500);
  assert.equal(
    (await createFetchClient('https://api.example.test').get('/check')).message,
    '요청에 실패했습니다.',
  );
  mock.restoreAll();
  mock.method(globalThis, 'fetch', async () => {
    throw new Error('offline');
  });
  assert.equal((await createFetchClient('https://api.example.test').get('/check')).success, false);
});

test('닉네임 어댑터가 공개 Auth API에 정규화한 닉네임을 보내고 응답을 검증한다', async () => {
  for (const available of [true, false, 'true', undefined]) {
    const request = mock.method(springFetch, 'post', async () => ({
      success: true,
      code: 200,
      message: '',
      data: { available },
    }));
    const result = await springSignupAdapter.checkNickname(' 루이 ');
    assert.deepEqual(request.mock.calls[0].arguments, [
      matchApiUrl.auth.nicknameCheck,
      { nickname: '루이' },
    ]);
    assert.equal(result.ok, available === true);
    mock.restoreAll();
  }
  mock.method(springFetch, 'post', async () => ({
    success: false,
    code: 'SERVICE_UNAVAILABLE',
    message: '조회할 수 없습니다.',
    data: null,
  }));
  assert.deepEqual(await springSignupAdapter.checkNickname('루이'), {
    ok: false,
    message: '조회할 수 없습니다.',
  });
});

test('최종 가입 어댑터가 오류 코드를 전달하고 닉네임 수정 후 같은 인증으로 재시도한다', async () => {
  const input: CaregiverSignupInput = {
    loginId: 'louie123',
    password: 'Q8!r2@T9#u4$P7%z',
    email: 'louie@example.test',
    emailVerificationProof: 'verified-proof',
    name: '루이',
    phoneNumber: '01012345678',
    nickname: '루이',
    address: '기존 주소',
  };
  const request = mock.method(springFetch, 'post', async () => ({
    success: false,
    code: 409,
    errorCode: 'NICKNAME_ALREADY_EXISTS',
    message: '이미 사용 중인 닉네임입니다.',
    data: null,
  }));
  assert.deepEqual(await springSignupAdapter.register(input), {
    ok: false,
    errorCode: 'NICKNAME_ALREADY_EXISTS',
    message: '이미 사용 중인 닉네임입니다.',
  });
  mock.restoreAll();
  const retry = mock.method(springFetch, 'post', async () => ({
    success: true,
    code: 201,
    message: '',
    data: null,
  }));
  assert.deepEqual(await springSignupAdapter.register({ ...input, nickname: '새닉네임' }), {
    ok: true,
  });
  assert.equal(request.mock.callCount(), 1);
  assert.equal(retry.mock.calls[0].arguments[0], matchApiUrl.auth.signup);
  assert.equal(
    (retry.mock.calls[0].arguments[1] as CaregiverSignupInput).emailVerificationProof,
    input.emailVerificationProof,
  );
});

test('닉네임 검증 후 사용 가능할 때만 다음 단계로 진행한다', async () => {
  const state = { ...initialSignupState, step: 'nickname' as const, nickname: ' 루이 ' };
  const checkNickname = mock.fn(async (nickname: string) => {
    assert.equal(nickname, '루이');
    return { ok: true as const };
  });
  const port = signupPort({ checkNickname });
  assert.equal((await submitSignup(port, state, posted(state))).step, 'phone');
  assert.equal(checkNickname.mock.callCount(), 1);
  const invalid = { ...state, nickname: '!' };
  assert.equal((await submitSignup(port, invalid, posted(invalid))).step, 'nickname');
  assert.equal(checkNickname.mock.callCount(), 1);
});

test('닉네임 중복과 조회 실패는 닉네임 단계에 오류를 표시한다', async () => {
  const state = { ...initialSignupState, step: 'nickname' as const, nickname: '루이' };
  for (const message of ['이미 사용 중인 닉네임입니다.', '잠시 후 다시 시도해 주세요.']) {
    const result = await submitSignup(
      signupPort({ checkNickname: async () => ({ ok: false, message }) }),
      state,
      posted(state),
    );
    assert.equal(result.step, 'nickname');
    assert.equal(result.fieldError, message);
  }
});

test('이메일 인증번호 요청 실패 메시지를 표시한다', async () => {
  const state = {
    ...initialSignupState,
    step: 'email' as const,
    emailLocal: 'louie',
    emailDomain: 'example.test',
  };
  const result = await submitSignup(
    signupPort({
      requestEmailCode: async () => ({ ok: false, message: '이미 사용 중인 이메일입니다.' }),
    }),
    state,
    posted(state, 'check-email'),
  );
  assert.equal(result.step, 'email');
  assert.equal(result.fieldError, '이미 사용 중인 이메일입니다.');
  assert.equal(result.emailLocked, false);
});

test('최종 가입 충돌을 오류 코드로 분기하고 입력을 보존한다', async () => {
  const state = {
    ...initialSignupState,
    step: 'petName' as const,
    nickname: '루이',
    loginId: 'louie',
    password: 'existing-password',
    emailLocal: 'louie',
    emailDomain: 'example.test',
    emailLocked: true,
    emailProof: 'verified-proof',
    emailSentAt: 123,
    address: '기존 주소',
    petName: '반려동물',
  };
  for (const intent of ['finish', 'skip-pet']) {
    for (const [errorCode, step] of [
      ['NICKNAME_ALREADY_EXISTS', 'nickname'],
      ['LOGIN_ID_ALREADY_EXISTS', 'loginId'],
      ['EMAIL_ALREADY_EXISTS', 'email'],
    ]) {
      const result = await submitSignup(
        signupPort({
          register: async () => ({ ok: false, errorCode, message: '중복되었습니다.' }),
        }),
        state,
        posted(state, intent),
      );
      assert.equal(result.step, step);
      assert.equal(result.fieldError, '중복되었습니다.');
      assert.equal(result.nickname, state.nickname);
      assert.equal(result.password, state.password);
      assert.equal(result.address, state.address);
      assert.equal(result.petName, state.petName);
      assert.equal(result.emailProof, step === 'email' ? '' : state.emailProof);
      assert.equal(result.emailLocked, step !== 'email');
      assert.equal(result.emailSentAt, step === 'email' ? 0 : state.emailSentAt);
    }
  }
});

test('아이디 중복 확인은 정규화한 아이디를 보내고 사용 가능 여부만 통과시킨다', async () => {
  const state = { ...initialSignupState, step: 'loginId' as const, loginId: ' louie12 ' };
  const checkLoginId = mock.fn(async (loginId: string) => {
    assert.equal(loginId, 'louie12');
    return { ok: true as const };
  });
  assert.equal(
    (await submitSignup(signupPort({ checkLoginId }), state, posted(state))).step,
    'password',
  );
  const taken = await submitSignup(
    signupPort({
      checkLoginId: async () => ({
        ok: false,
        message: '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.',
      }),
    }),
    { ...state, loginId: 'louie12' },
    posted({ ...state, loginId: 'louie12' }),
  );
  assert.equal(taken.step, 'loginId');
  assert.equal(taken.fieldError, '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.');
  assert.equal(checkLoginId.mock.callCount(), 1);
});

test('아이디 중복 확인 응답의 사용 가능 여부와 오류 메시지를 유지한다', async () => {
  const request = mock.method(springFetch, 'post', async () => ({
    success: true,
    code: 200,
    message: '',
    data: { available: false },
  }));
  assert.deepEqual(await springSignupAdapter.checkLoginId(' louie12 '), {
    ok: false,
    message: '이미 사용 중인 아이디예요. 다른 아이디를 입력해 주세요.',
  });
  assert.deepEqual(request.mock.calls[0].arguments, [
    matchApiUrl.auth.loginIdCheck,
    { loginId: 'louie12' },
  ]);
  mock.restoreAll();
  mock.method(springFetch, 'post', async () => ({
    success: false,
    code: 503,
    errorCode: 'SERVICE_UNAVAILABLE',
    message: '일시적으로 요청을 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.',
    data: null,
  }));
  assert.deepEqual(await springSignupAdapter.checkLoginId('louie12'), {
    ok: false,
    message: '일시적으로 요청을 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.',
  });
});

test('인증번호 발송 202와 중복 이메일 409를 사용자 메시지로 유지한다', async () => {
  respond({ code: 202, data: null }, 202);
  const sent = await createFetchClient('https://api.example.test').post('/email/code');
  assert.equal(sent.success, true);
  assert.equal(sent.data, null);
  mock.restoreAll();
  respond(
    {
      code: 409,
      errorCode: 'EMAIL_ALREADY_EXISTS',
      message: '이미 사용 중인 이메일입니다. 다른 이메일을 입력해 주세요.',
    },
    409,
  );
  const duplicate = await createFetchClient('https://api.example.test').post('/email/code');
  assert.equal(duplicate.success, false);
  assert.equal(duplicate.message, '이미 사용 중인 이메일입니다. 다른 이메일을 입력해 주세요.');
  mock.restoreAll();
  respond({ code: 200, data: { emailVerificationProof: 'verified-proof' } });
  mock.method(springFetch, 'post', createFetchClient('https://api.example.test').post);
  assert.deepEqual(await springSignupAdapter.verifyEmailCode('louie@example.test', '123456'), {
    ok: true,
    proof: 'verified-proof',
  });
});

test('직접 입력한 도메인으로만 인증번호를 요청한다', async () => {
  const state = {
    ...initialSignupState,
    step: 'email' as const,
    emailLocal: 'louie',
    emailDomain: '직접 입력',
    emailDomainCustom: ' example.test ',
  };
  const requestEmailCode = mock.fn(async (email: string) => {
    assert.equal(email, 'louie@example.test');
    return { ok: true as const };
  });
  const sent = await submitSignup(
    signupPort({ requestEmailCode }),
    state,
    posted(state, 'check-email'),
  );
  assert.equal(sent.emailLocked, true);
  assert.equal(sent.emailDomain, '직접 입력');
  assert.equal(sent.emailDomainCustom, ' example.test ');
  assert.equal(requestEmailCode.mock.callCount(), 1);

  const missingDomain = { ...state, emailDomain: '', emailDomainCustom: 'example.test' };
  const skipped = await submitSignup(
    signupPort({ requestEmailCode }),
    missingDomain,
    posted(missingDomain, 'check-email'),
  );
  assert.equal(skipped.fieldError, '이메일을 확인해 주세요.');
  assert.equal(skipped.emailLocked, false);
  assert.equal(requestEmailCode.mock.callCount(), 1);
});

test('알 수 없는 가입 오류는 단계 이동 없이 표시하고 성공 시 완료한다', async () => {
  const state = { ...initialSignupState, step: 'petName' as const };
  const result = await submitSignup(
    signupPort({
      register: async () => ({
        ok: false,
        errorCode: 'SERVICE_UNAVAILABLE',
        message: '아이디를 포함한 요청을 처리하지 못했습니다.',
      }),
    }),
    state,
    posted(state, 'skip-pet'),
  );
  assert.equal(result.step, 'petName');
  assert.equal(result.formError, '아이디를 포함한 요청을 처리하지 못했습니다.');
  assert.equal((await submitSignup(signupPort(), state, posted(state, 'skip-pet'))).step, 'done');
});
