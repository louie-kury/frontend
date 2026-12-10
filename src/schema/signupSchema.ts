import { z } from 'zod';

export const SIGNUP_STEPS = [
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
] as const;

export type SignupStep = (typeof SIGNUP_STEPS)[number];

export const REQUIRED_TERM_IDS = [
  'age',
  'service',
  'privacy',
  'location',
  'share',
  'chat',
] as const;

export const loginIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{4,20}$/, '아이디는 영문과 숫자 4~20자로 입력해 주세요.');

export const nameSchema = z
  .string()
  .trim()
  .regex(/^\S{2,50}$/, '성명은 공백 없이 2~50자로 입력해 주세요.');

export const nicknameSchema = z
  .string()
  .trim()
  .regex(/^[가-힣A-Za-z0-9]{2,10}$/, '닉네임은 2~10자의 영문, 숫자, 한글로 입력해 주세요.');

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^010[0-9]{8}$/, '010으로 시작하는 숫자 11자리를 입력해 주세요.');

export const signupAddressSchema = z.object({
  zip: z.string().trim().min(1, '주소를 찾아 주세요.'),
  address: z.string().trim().min(1, '주소를 찾아 주세요.'),
});

export const emailSchema = z.string().trim().email('이메일을 확인해 주세요.');

export const emailCodeSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{6}$/, '인증번호 6자리를 입력해 주세요.');

function hasRepeatOrSequence(password: string) {
  if (/(.)\1\1/.test(password)) {
    return true;
  }
  const codes = [...password].map((char) => char.codePointAt(0) ?? 0);
  for (let index = 0; index < codes.length - 2; index += 1) {
    if (codes[index + 1] === codes[index] + 1 && codes[index + 2] === codes[index + 1] + 1) {
      return true;
    }
  }
  return false;
}

export function passwordChecks(password: string) {
  const started = password.length > 0;
  const kinds = [/[A-Za-z]/, /\d/, /[!@#$%^&*]/].filter((pattern) => pattern.test(password)).length;
  return {
    started,
    combination: password.length >= 15 && password.length <= 64 && kinds >= 2,
    allowed: started && !/[^A-Za-z0-9!@#$%^&*]/.test(password),
    noSpace: started && !/\s/.test(password),
    noRun: started && !hasRepeatOrSequence(password),
  };
}

export const passwordSchema = z.string().superRefine((value, ctx) => {
  const checks = passwordChecks(value);
  if (!checks.combination || !checks.allowed || !checks.noSpace || !checks.noRun) {
    ctx.addIssue({ code: 'custom', message: '비밀번호 기준을 확인해 주세요.' });
  }
});

export const termsSchema = z
  .array(z.string())
  .refine(
    (terms) => REQUIRED_TERM_IDS.every((id) => terms.includes(id)),
    '필수 약관에 모두 동의해 주세요.',
  );

export type CaregiverSignupInput = {
  loginId: string;
  password: string;
  email: string;
  emailVerificationProof: string;
  name: string;
  phoneNumber: string;
  nickname: string;
  address: string;
};

export const caregiverSignupSchema = z.object({
  loginId: loginIdSchema,
  password: passwordSchema,
  email: emailSchema,
  emailVerificationProof: z.string().min(1, '이메일 인증을 완료해 주세요.'),
  name: nameSchema,
  phoneNumber: phoneSchema,
  nickname: nicknameSchema,
  address: z.string().trim().min(1, '주소를 입력해 주세요.').max(255),
});

export function caregiverSignupIssue(input: CaregiverSignupInput) {
  const parsed = caregiverSignupSchema.safeParse(input);
  if (parsed.success) {
    return '';
  }
  return parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.';
}

export function signupEmailAddress(local: string, domain: string, domainCustom: string) {
  const host = domain === '직접 입력' ? domainCustom.trim() : domain.trim();
  const name = local.trim();
  if (!name || !host) {
    return '';
  }
  return `${name}@${host}`;
}
