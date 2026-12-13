'use client';

import type { ComponentProps } from 'react';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { joinClass } from '@/components/ui/cn';

export function progressButtonClass(layout: 'block' | 'split' = 'block') {
  return joinClass(
    'flex h-12 items-center justify-center rounded-[13px] border-0 bg-ink font-sans text-base font-medium text-white shadow-none',
    'disabled:bg-shell disabled:text-mute disabled:opacity-100',
    layout === 'block' ? 'w-full' : 'flex-1',
  );
}

export function ConsultProgressButton({
  intent,
  children,
  pendingLabel = '처리 중',
  disabled = false,
  label,
  layout = 'block',
  formAction,
  type = 'submit',
}: {
  intent?: string;
  children: React.ReactNode;
  pendingLabel?: React.ReactNode;
  disabled?: boolean;
  label?: string;
  layout?: 'block' | 'split';
  formAction?: ComponentProps<'button'>['formAction'];
  type?: 'submit' | 'button';
}) {
  const className = progressButtonClass(layout);
  if (intent) {
    return (
      <ConsultSubmitButton
        intent={intent}
        disabled={disabled}
        pendingLabel={pendingLabel}
        label={label}
        className={className}
      >
        {children}
      </ConsultSubmitButton>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled}
      formAction={formAction}
      aria-label={label}
      className={className}
    >
      {children}
    </button>
  );
}
