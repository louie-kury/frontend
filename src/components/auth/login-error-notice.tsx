'use client';

import { useSyncExternalStore } from 'react';
import { socialLoginError, socialLoginMessages } from '@/domains/auth/domain/social-login';

function subscribe() {
  return () => undefined;
}
function errorSnapshot() {
  return new URLSearchParams(window.location.search).get('error') ?? '';
}

export function LoginErrorNotice() {
  const code = useSyncExternalStore(subscribe, errorSnapshot, () => '');
  if (!code) return null;
  return (
    <p role="alert" className="mt-4 rounded-xl bg-[#f8ece8] px-3.5 py-3 text-sm text-[#8a3d32]">
      {socialLoginMessages[socialLoginError(code)]}
    </p>
  );
}
