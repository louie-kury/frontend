'use server';

import { submitSignup as runSignup } from '@/domains/signup/application/submitSignup';
import { signupGateway } from '@/domains/signup/composition';
import type { SignupFormState } from '@/domains/signup/domain/state';

export async function submitSignup(prev: SignupFormState, formData: FormData) {
  return runSignup(signupGateway, prev, formData);
}
