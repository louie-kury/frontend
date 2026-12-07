'use client';

import { signIn } from 'next-auth/react';
import { CONTINUE_PATH } from '@/lib/returnTo';

export function KakaoLoginButton() {
  return (
    <button
      type="button"
      onClick={() => signIn('kakao', { callbackUrl: CONTINUE_PATH })}
      className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#FEE500] text-[15px] font-bold text-[#3c1e1e]"
    >
      <KakaoMark />
      카카오로 로그인
    </button>
  );
}

function KakaoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#3C1E1E"
        d="M9 1.5C4.3 1.5.6 4.4.6 8c0 2.3 1.5 4.3 3.8 5.5l-.7 3.2a.3.3 0 0 0 .5.3l3.6-2.4c.4 0 .8.1 1.2.1 4.7 0 8.4-2.9 8.4-6.5S13.7 1.5 9 1.5Z"
      />
    </svg>
  );
}
