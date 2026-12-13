'use client';

import { useFormStatus } from 'react-dom';
import { useConsultPending } from '@/components/atoms/consult-pending';

export function ConsultSubmitButton({
  intent,
  children,
  pendingLabel = '처리 중',
  className,
  disabled = false,
  label,
  pressed = false,
  onClick,
}: {
  intent: string;
  children: React.ReactNode;
  pendingLabel?: React.ReactNode;
  className?: string;
  disabled?: boolean;
  label?: string;
  pressed?: boolean;
  onClick?: () => void;
}) {
  const status = useFormStatus();
  const pendingState = useConsultPending();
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
      aria-busy={pending}
      aria-pressed={pressed}
      aria-label={label}
      className={className}
      onClick={onClick}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
