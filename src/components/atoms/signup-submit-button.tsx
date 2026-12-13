'use client';

import { useFormStatus } from 'react-dom';
import type { Ref } from 'react';
import type { SignupIntent } from '@/domains/signup/domain/state';
import { useSignupPending } from '@/components/atoms/signup-pending';

export function SignupSubmitButton({
  intent,
  children,
  pendingLabel = '처리 중',
  className,
  disabled = false,
  ariaLabel,
  ref,
}: {
  intent: SignupIntent;
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
  ref?: Ref<HTMLButtonElement>;
}) {
  const status = useFormStatus();
  const pendingState = useSignupPending();
  const submitted = status.data?.get('intent');
  const pending =
    (status.pending && submitted === intent) ||
    (pendingState.isPending && pendingState.pendingIntent === intent);
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      disabled={disabled || status.pending || pendingState.isPending}
      aria-label={ariaLabel}
      aria-busy={pending}
      className={className}
      ref={ref}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
