import { SIGNUP_STEPS, type SignupStep } from '@/schema/signupSchema';

export type SignupIntent =
  | 'next'
  | 'back'
  | 'check-email'
  | 'verify-email'
  | 'reset-email'
  | 'set-address'
  | 'finish'
  | 'skip-pet';

export type SignupFormState = {
  step: SignupStep;
  social: boolean;
  loginId: string;
  password: string;
  name: string;
  nickname: string;
  phoneNumber: string;
  emailLocal: string;
  emailDomain: string;
  emailDomainCustom: string;
  emailProof: string;
  emailLocked: boolean;
  emailSentAt: number;
  zip: string;
  address: string;
  detail: string;
  profilePublic: boolean;
  petName: string;
  species: string;
  breed: string;
  petGender: string;
  neutered: string;
  weight: string;
  birthday: string;
  birthdayUnknown: boolean;
  age: string;
  ageUnknown: boolean;
  primaryPet: boolean;
  terms: string[];
  fieldError: string;
  formError: string;
  seq: number;
};

export const initialSignupState: SignupFormState = {
  step: 'terms',
  social: false,
  loginId: '',
  password: '',
  name: '',
  nickname: '',
  phoneNumber: '',
  emailLocal: '',
  emailDomain: '',
  emailDomainCustom: '',
  emailProof: '',
  emailLocked: false,
  emailSentAt: 0,
  zip: '',
  address: '',
  detail: '',
  profilePublic: true,
  petName: '',
  species: '',
  breed: '',
  petGender: '',
  neutered: '',
  weight: '',
  birthday: '',
  birthdayUnknown: false,
  age: '',
  ageUnknown: false,
  primaryPet: false,
  terms: [],
  fieldError: '',
  formError: '',
  seq: 0,
};

export function signupFlow(social: boolean) {
  return social ? SIGNUP_STEPS.filter((step) => step !== 'password') : [...SIGNUP_STEPS];
}

export function signupNeighbor(step: SignupStep, social: boolean, direction: 'next' | 'back') {
  const flow = signupFlow(social);
  const index = Math.max(flow.indexOf(step), 0);
  const target = direction === 'next' ? flow[index + 1] : flow[index - 1];
  return target ?? step;
}
