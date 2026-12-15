'use client';

import { useRouter } from 'next/navigation';
import { authReturnPath } from '@/components/auth/auth-return';

export function AuthCloseButton({
  label = '닫기',
  onClose,
}: {
  label?: string;
  onClose?: () => void;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        if (onClose) {
          onClose();
          return;
        }
        router.push(authReturnPath());
      }}
      className="flex size-11 shrink-0 items-center justify-center"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 6L18 18M18 6L6 18" stroke="#4E3B3D" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
