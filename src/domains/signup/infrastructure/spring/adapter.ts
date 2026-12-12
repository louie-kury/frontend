import type { SignupPort } from '@/domains/signup/application/port';
import {
  checkSignupLoginId,
  checkSignupNickname,
  registerCaregiver,
  requestSignupEmailCode,
  verifySignupEmailCode,
} from '@/domains/signup/infrastructure/spring/client';

export const springSignupAdapter: SignupPort = {
  checkLoginId: checkSignupLoginId,
  checkNickname: checkSignupNickname,
  requestEmailCode: requestSignupEmailCode,
  verifyEmailCode: verifySignupEmailCode,
  register: registerCaregiver,
};
