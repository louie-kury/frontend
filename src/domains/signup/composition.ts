import type { SignupPort } from '@/domains/signup/application/port';
import { springSignupAdapter } from '@/domains/signup/infrastructure/spring/adapter';

export const signupGateway: SignupPort = springSignupAdapter;
