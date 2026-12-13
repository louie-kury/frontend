import type { AuthPort } from '@/domains/auth/application/port';
import { springAuthAdapter } from '@/domains/auth/infrastructure/spring/adapter';

export const authGateway: AuthPort = springAuthAdapter;
