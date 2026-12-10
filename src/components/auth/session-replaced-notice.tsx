'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
  SESSION_REPLACED_MARK,
  SESSION_REPLACED_MESSAGE,
  SESSION_REPLACED_NOTICE,
} from '@/lib/gatewayAccess';

function subscribe() {
  return () => undefined;
}

function noticeSnapshot() {
  return new URLSearchParams(window.location.search).get('notice') ?? '';
}

export function SessionReplacedNotice() {
  const notice = useSyncExternalStore(subscribe, noticeSnapshot, () => '');
  const visible = notice === SESSION_REPLACED_NOTICE;

  useEffect(() => {
    if (!visible) return;
    window.sessionStorage.removeItem(SESSION_REPLACED_MARK);
  }, [visible]);

  if (!visible) {
    return null;
  }
  return (
    <p className="mt-4 rounded-xl bg-[#f8ece8] px-3.5 py-3 text-sm text-[#8a3d32]">
      {SESSION_REPLACED_MESSAGE}
    </p>
  );
}
