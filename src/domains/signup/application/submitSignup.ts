import { unstable_rethrow } from 'next/navigation';
import type { SignupPort } from '@/domains/signup/application/port';
import {
  signupNeighbor,
  type SignupFormState,
  type SignupIntent,
} from '@/domains/signup/domain/state';
import {
  emailCodeSchema,
  emailSchema,
  loginIdSchema,
  nameSchema,
  nicknameSchema,
  passwordSchema,
  phoneSchema,
  signupEmailAddress,
  signupAddressSchema,
  termsSchema,
  type SignupStep,
} from '@/schema/signupSchema';

const EMAIL_CODE_MS = 180_000;

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === 'string' ? value : '';
}

function readFlag(formData: FormData, key: string) {
  const value = readText(formData, key);
  return value === '1' || value === 'on' || value === 'true';
}

function readIntent(formData: FormData): SignupIntent {
  const intent = readText(formData, 'intent');
  if (
    intent === 'back' ||
    intent === 'check-email' ||
    intent === 'verify-email' ||
    intent === 'reset-email' ||
    intent === 'finish' ||
    intent === 'set-address' ||
    intent === 'skip-pet'
  ) {
    return intent;
  }
  return 'next';
}

function readStep(value: string): SignupStep {
  if (value === 'street' || value === 'detail') {
    return 'zip';
  }
  const steps: SignupStep[] = [
    'terms',
    'loginId',
    'password',
    'name',
    'nickname',
    'phone',
    'email',
    'zip',
    'privacy',
    'petName',
    'petKind',
    'petGender',
    'petBody',
    'petAge',
    'done',
  ];
  return steps.find((step) => step === value) ?? 'terms';
}

function posted(prev: SignupFormState, formData: FormData): SignupFormState {
  const terms = formData.getAll('terms').filter((item): item is string => typeof item === 'string');
  const breedChoice = readText(formData, 'breed');
  return {
    ...prev,
    social: readFlag(formData, 'social'),
    loginId: readText(formData, 'loginId'),
    password: readText(formData, 'password'),
    name: readText(formData, 'name'),
    nickname: readText(formData, 'nickname'),
    phoneNumber: readText(formData, 'phoneNumber'),
    emailLocal: readText(formData, 'emailLocal'),
    emailDomain: readText(formData, 'emailDomain'),
    emailDomainCustom: readText(formData, 'emailDomainCustom'),
    emailProof: readText(formData, 'emailProof'),
    emailLocked: readFlag(formData, 'emailLocked'),
    emailSentAt: Number(readText(formData, 'emailSentAt')) || 0,
    zip: readText(formData, 'zip'),
    address: readText(formData, 'address'),
    detail: readText(formData, 'detail'),
    profilePublic: formData.has('profilePublic')
      ? readFlag(formData, 'profilePublic')
      : readStep(readText(formData, 'step')) === 'privacy'
        ? false
        : prev.profilePublic,
    petName: readText(formData, 'petName'),
    species: readText(formData, 'species'),
    breed: breedChoice === '직접 입력' ? readText(formData, 'breedCustom') : breedChoice,
    petGender: readText(formData, 'petGender'),
    neutered: readText(formData, 'neutered'),
    weight: readText(formData, 'weight'),
    birthday: readText(formData, 'birthday'),
    birthdayUnknown: readFlag(formData, 'birthdayUnknown'),
    age: readText(formData, 'age'),
    ageUnknown: readFlag(formData, 'ageUnknown'),
    primaryPet: readFlag(formData, 'primaryPet'),
    terms,
    fieldError: '',
    formError: '',
    seq: prev.seq + 1,
  };
}

function fail(state: SignupFormState, fieldError: string, step = state.step): SignupFormState {
  return { ...state, step, fieldError, formError: '' };
}

function issue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? '입력값을 확인해 주세요.';
}

function validateStep(state: SignupFormState) {
  if (state.step === 'terms') {
    const parsed = termsSchema.safeParse(state.terms);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'loginId') {
    const parsed = loginIdSchema.safeParse(state.loginId);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'password') {
    const parsed = passwordSchema.safeParse(state.password);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'name') {
    const parsed = nameSchema.safeParse(state.name);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'nickname') {
    const parsed = nicknameSchema.safeParse(state.nickname);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'phone') {
    const parsed = phoneSchema.safeParse(state.phoneNumber);
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'email') {
    if (!state.emailProof) {
      return '이메일 인증을 완료해 주세요.';
    }
    return '';
  }
  if (state.step === 'zip') {
    const parsed = signupAddressSchema.safeParse({ zip: state.zip, address: state.address });
    return parsed.success ? '' : issue(parsed.error);
  }
  if (state.step === 'petName' && !state.petName.trim()) {
    return '반려동물 이름을 입력해 주세요.';
  }
  if (state.step === 'petKind' && (!state.species || !state.breed.trim())) {
    return '종류와 품종을 선택해 주세요.';
  }
  if (state.step === 'petGender' && !state.petGender) {
    return '성별을 선택해 주세요.';
  }
  if (state.step === 'petBody' && (!state.neutered || !state.weight.trim())) {
    return '중성화와 몸무게를 입력해 주세요.';
  }
  if (state.step === 'petAge') {
    const birthdayOk = state.birthdayUnknown || Boolean(state.birthday.trim());
    const ageOk = state.ageUnknown || Boolean(state.age.trim());
    if (!birthdayOk || !ageOk) {
      return '생일 또는 나이를 입력해 주세요.';
    }
  }
  return '';
}

export async function submitSignup(
  port: SignupPort,
  prev: SignupFormState,
  formData: FormData,
): Promise<SignupFormState> {
  const intent = readIntent(formData);
  const current = posted({ ...prev, step: readStep(readText(formData, 'step')) }, formData);
  if (intent === 'back') {
    return {
      ...current,
      step: signupNeighbor(current.step, current.social, 'back'),
      fieldError: '',
    };
  }
  if (intent === 'set-address') {
    const parsed = signupAddressSchema.safeParse({ zip: current.zip, address: current.address });
    if (!parsed.success) {
      return fail({ ...current, step: 'zip' }, issue(parsed.error));
    }
    return {
      ...current,
      step: 'zip',
      zip: parsed.data.zip,
      address: parsed.data.address,
      fieldError: '',
      formError: '',
    };
  }
  if (intent === 'reset-email') {
    return {
      ...current,
      step: 'email',
      emailLocked: false,
      emailProof: '',
      emailSentAt: 0,
      fieldError: '',
      formError: '인증번호를 다시 받아 이메일 인증을 진행해 주세요.',
    };
  }

  try {
    if (intent === 'check-email' || intent === 'verify-email') {
      const email = signupEmailAddress(
        current.emailLocal,
        current.emailDomain,
        current.emailDomainCustom,
      );
      const parsedEmail = emailSchema.safeParse(email);
      if (!parsedEmail.success) {
        return fail({ ...current, step: 'email' }, issue(parsedEmail.error));
      }
      if (intent === 'check-email') {
        const sent = await port.requestEmailCode(parsedEmail.data);
        if (!sent.ok) {
          return fail(
            { ...current, step: 'email', emailLocked: false, emailSentAt: 0 },
            sent.message,
          );
        }
        return {
          ...current,
          step: 'email',
          emailLocked: true,
          emailSentAt: Date.now(),
          emailProof: '',
          fieldError: '',
          formError: '사용할 수 있는 이메일입니다. 인증번호를 보냈습니다.',
        };
      }
      if (!current.emailLocked || !current.emailSentAt) {
        return fail(
          { ...current, step: 'email' },
          '인증번호 받기를 눌러 인증번호를 먼저 받아 주세요.',
        );
      }
      if (Date.now() - current.emailSentAt > EMAIL_CODE_MS) {
        return fail(
          { ...current, step: 'email' },
          '인증 시간이 지났습니다. 이메일 확인부터 다시 해 주세요.',
        );
      }
      const parsedCode = emailCodeSchema.safeParse(readText(formData, 'emailCode'));
      if (!parsedCode.success) {
        return fail({ ...current, step: 'email' }, issue(parsedCode.error));
      }
      const verified = await port.verifyEmailCode(parsedEmail.data, parsedCode.data);
      if (!verified.ok) {
        return fail({ ...current, step: 'email' }, verified.message);
      }
      return {
        ...current,
        step: 'zip',
        emailProof: verified.proof,
        fieldError: '',
        formError: '',
      };
    }

    const stepError = validateStep(current);
    if (stepError && intent !== 'skip-pet') {
      return fail(current, stepError);
    }
    if (intent === 'next' && current.step === 'loginId') {
      const available = await port.checkLoginId(current.loginId.trim());
      if (!available.ok) {
        return fail(current, available.message);
      }
    }
    if (intent === 'next' && current.step === 'nickname') {
      const available = await port.checkNickname(current.nickname.trim());
      if (!available.ok) {
        return fail(current, available.message);
      }
    }
    if (intent === 'finish' || intent === 'skip-pet' || current.step === 'petAge') {
      if (current.social) {
        return fail(current, '소셜 계정은 아직 비밀번호 없이 가입할 수 없어요.', 'loginId');
      }
      const registered = await port.register({
        loginId: current.loginId.trim(),
        password: current.password,
        email: signupEmailAddress(
          current.emailLocal,
          current.emailDomain,
          current.emailDomainCustom,
        ),
        emailVerificationProof: current.emailProof,
        name: current.name.trim(),
        phoneNumber: current.phoneNumber.trim(),
        nickname: current.nickname.trim(),
        address: [current.zip, current.address, current.detail]
          .filter(Boolean)
          .join(' ')
          .slice(0, 255),
      });
      if (!registered.ok) {
        if (registered.errorCode === 'NICKNAME_ALREADY_EXISTS') {
          return fail(current, registered.message, 'nickname');
        }
        if (registered.errorCode === 'LOGIN_ID_ALREADY_EXISTS') {
          return fail(current, registered.message, 'loginId');
        }
        if (registered.errorCode === 'EMAIL_ALREADY_EXISTS') {
          return fail(
            { ...current, emailProof: '', emailLocked: false, emailSentAt: 0 },
            registered.message,
            'email',
          );
        }
        return { ...current, fieldError: '', formError: registered.message };
      }
      return { ...current, step: 'done', fieldError: '', formError: '' };
    }
    if (intent !== 'next') {
      return current;
    }
    return {
      ...current,
      step: signupNeighbor(current.step, current.social, 'next'),
      fieldError: '',
      formError: '',
    };
  } catch (error) {
    unstable_rethrow(error);
    return { ...current, formError: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.' };
  }
}
