'use client';

import { useEffect, type ReactNode } from 'react';
import { Heading } from '@/components/ui/type';

export function BottomDrawer({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="absolute inset-0 z-40 flex items-end" role="presentation">
      <button
        type="button"
        aria-label="닫기"
        onClick={onClose}
        className="absolute inset-0 bg-[#1c1416]/75"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="drawer-sheet relative z-10 max-h-[80%] w-full overflow-y-auto rounded-t-[28px] bg-[#fffdfa] px-5 pt-3 pb-6"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#e4d8d4]" aria-hidden="true" />
        <Heading>{title}</Heading>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}
