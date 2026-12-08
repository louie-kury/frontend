import type { SignupPort } from '@/domains/signup/application/port';
import {
  checkSignupLoginId,
  registerCaregiver,
  requestSignupEmailCode,
  verifySignupEmailCode,
} from '@/domains/signup/infrastructure/spring/client';

export const springSignupAdapter: SignupPort = {
  checkLoginId: checkSignupLoginId,
  requestEmailCode: requestSignupEmailCode,
  verifyEmailCode: verifySignupEmailCode,
  register: registerCaregiver,
};
