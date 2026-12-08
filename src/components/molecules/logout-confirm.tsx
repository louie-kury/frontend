'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { primarySplitClass, secondarySplitClass } from '@/components/ui/action-button';
import { Heading, Text } from '@/components/ui/type';

export function LogoutConfirm({
  open,
  pending,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [screen, setScreen] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setScreen(document.getElementById('app-screen'));
  }, []);

  useEffect(() => {
    if (!open || pending) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, open, pending]);

  if (!open || !screen) {
    return null;
  }

  return createPortal(
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
      <button
        type="button"
        aria-label="닫기"
        disabled={pending}
        onClick={onCancel}
        className="absolute inset-0 bg-[#1c1416]/75"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-confirm-title"
        className="relative z-10 w-full rounded-[28px] bg-[#fffdfa] px-5 pt-6 pb-5"
      >
        <Heading id="logout-confirm-title">로그아웃할까요?</Heading>
        <Text size="caption" tone="muted" className="mt-2">
          이 기기에서 로그아웃합니다.
        </Text>
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className={secondarySplitClass}
            disabled={pending}
            onClick={onCancel}
          >
            취소
          </button>
          <button
            type="button"
            className={primarySplitClass}
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? '로그아웃 중' : '로그아웃'}
          </button>
        </div>
      </div>
    </div>,
    screen,
  );
}
