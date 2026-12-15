'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { primarySplitClass, secondarySplitClass } from '@/components/ui/action-button';
import { Heading, Text } from '@/components/ui/type';

export function SignupLeaveConfirm({
  open,
  onStay,
  onLeave,
}: {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onStay();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStay, open]);

  const screen = open ? document.getElementById('app-screen') : null;
  if (!open || !screen) return null;

  return createPortal(
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
      <button
        type="button"
        aria-label="계속 가입"
        onClick={onStay}
        className="absolute inset-0 bg-[#1c1416]/75"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-leave-title"
        className="relative z-10 w-full rounded-[28px] bg-[#fffdfa] px-5 pt-6 pb-5"
      >
        <Heading id="signup-leave-title">가입을 취소할까요?</Heading>
        <Text size="caption" tone="muted" className="mt-2">
          지금까지 입력한 내용은 저장되지 않습니다.
        </Text>
        <div className="mt-5 flex gap-2">
          <button type="button" className={secondarySplitClass} onClick={onStay}>
            계속 가입
          </button>
          <button type="button" className={primarySplitClass} onClick={onLeave}>
            가입 취소
          </button>
        </div>
      </div>
    </div>,
    screen,
  );
}
