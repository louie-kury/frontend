'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { myPrimarySplitClass, mySecondarySplitClass } from '@/components/atoms/my-field';
import { Heading, Text } from '@/components/ui/type';

export function MyConfirm({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel = '닫기',
  pending = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel?: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel, open]);

  const screen =
    open && typeof document !== 'undefined' ? document.getElementById('app-screen') : null;
  if (!open || !screen) {
    return null;
  }

  return createPortal(
    <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
      <button
        type="button"
        aria-label="닫기"
        className="absolute inset-0 bg-[#1c1416]/75"
        onClick={onCancel}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="my-confirm-title"
        className="relative z-10 w-full rounded-[28px] bg-[#fffdfa] px-5 pt-6 pb-5"
      >
        <Heading id="my-confirm-title">{title}</Heading>
        {body ? (
          <Text size="caption" tone="muted" className="mt-2">
            {body}
          </Text>
        ) : null}
        <div className="mt-5 flex gap-2">
          <button
            type="button"
            className={mySecondarySplitClass}
            disabled={pending}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={myPrimarySplitClass}
            disabled={pending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    screen,
  );
}
