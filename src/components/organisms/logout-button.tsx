'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { useAuth } from '@/components/providers/AuthProvider';

export function LogoutButton() {
  const { clearSession } = useAuth();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    clearSession();
    await signOut({ callbackUrl: '/' });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center text-sm font-bold text-[#b14040]"
      >
        로그아웃
      </button>
      <MyConfirm
        open={open}
        title="로그아웃 하시겠습니까?"
        confirmLabel={pending ? '로그아웃 중' : '확인'}
        pending={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          void logout();
        }}
      />
    </>
  );
}
