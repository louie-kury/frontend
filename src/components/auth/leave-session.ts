'use client';

import { signOut } from 'next-auth/react';

const PHOTO_KEY = 'louie-profile-photo';

// 화면 상태만 지우면 다음 이동이 서버 세션으로 내 정보를 다시 그린다.
export async function leaveSignedInSession() {
  await fetch('/api/auth/retire', { method: 'POST', credentials: 'same-origin' }).catch(() => null);
  await signOut({ redirect: false }).catch(() => null);
  window.sessionStorage.removeItem(PHOTO_KEY);
  window.location.replace('/');
}
