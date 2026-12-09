'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { SignupIntent } from '@/domains/signup/domain/state';

type SignupPendingValue = {
  isPending: boolean;
  pendingIntent: SignupIntent | null;
};

const SignupPendingContext = createContext<SignupPendingValue>({
  isPending: false,
  pendingIntent: null,
});

export function SignupPendingProvider({
  value,
  children,
}: {
  value: SignupPendingValue;
  children: ReactNode;
}) {
  return <SignupPendingContext.Provider value={value}>{children}</SignupPendingContext.Provider>;
}

export function useSignupPending() {
  return useContext(SignupPendingContext);
}
