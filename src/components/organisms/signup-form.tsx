'use client';

import { useActionState, useOptimistic, useTransition, type ReactNode } from 'react';
import {
  initialSignupState,
  type SignupFormState,
  type SignupIntent,
} from '@/domains/signup/domain/state';
import { submitSignup } from '@/domains/signup/interface/actions';
import { SignupPendingProvider } from '@/components/atoms/signup-pending';

function readIntent(formData: FormData): SignupIntent {
  const intent = formData.get('intent');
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

export function SignupForm({ children }: { children: (state: SignupFormState) => ReactNode }) {
  const [state, formAction, actionPending] = useActionState(submitSignup, initialSignupState);
  const [pendingIntent, setPendingIntent] = useOptimistic<SignupIntent | null, SignupIntent>(
    null,
    (_current, intent) => intent,
  );
  const [transitionPending, startTransition] = useTransition();
  const isPending = actionPending || transitionPending;

  const submit = (formData: FormData) => {
    const intent = readIntent(formData);
    startTransition(() => {
      setPendingIntent(intent);
      formAction(formData);
    });
  };

  return (
    <form
      action={submit}
      noValidate
      aria-busy={isPending}
      className="flex h-full min-h-0 flex-col bg-[#faf6f2]"
    >
      <SignupPendingProvider value={{ isPending, pendingIntent }}>
        {children(state)}
      </SignupPendingProvider>
    </form>
  );
}
