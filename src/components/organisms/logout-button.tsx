'use client';

import { useState } from 'react';
import { leaveSignedInSession } from '@/components/auth/leave-session';
import { MyConfirm } from '@/components/molecules/my-confirm';

export function LogoutButton() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await leaveSignedInSession();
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
