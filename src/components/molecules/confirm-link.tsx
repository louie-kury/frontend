'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import {
  myPrimaryClass,
  myPrimarySplitClass,
  mySecondarySplitClass,
} from '@/components/atoms/my-field';
import { Heading, Text } from '@/components/ui/type';

export function ConfirmLink({
  href,
  label,
  title,
  body,
  confirmLabel,
  className = myPrimaryClass,
}: {
  href: string;
  label: string;
  title: string;
  body?: string;
  confirmLabel: string;
  className?: string;
}) {
  const router = useRouter();
  const titleId = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const screen =
    open && typeof document !== 'undefined' ? document.getElementById('app-screen') : null;

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && screen
        ? createPortal(
            <div className="absolute inset-0 z-50 flex items-center justify-center px-6">
              <button
                type="button"
                aria-label="닫기"
                className="absolute inset-0 bg-[#1c1416]/75"
                onClick={() => setOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="relative z-10 w-full rounded-[28px] bg-[#fffdfa] px-5 pt-6 pb-5"
              >
                <Heading id={titleId}>{title}</Heading>
                {body ? (
                  <Text size="caption" tone="muted" className="mt-2">
                    {body}
                  </Text>
                ) : null}
                <div className="mt-5 flex gap-2">
                  <button
                    type="button"
                    className={mySecondarySplitClass}
                    onClick={() => setOpen(false)}
                  >
                    닫기
                  </button>
                  <button
                    type="button"
                    className={myPrimarySplitClass}
                    onClick={() => router.push(href)}
                  >
                    {confirmLabel}
                  </button>
                </div>
              </div>
            </div>,
            screen,
          )
        : null}
    </>
  );
}
