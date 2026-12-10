'use client';

import { useEffect, useRef } from 'react';
import { SESSION_REPLACED_MARK, SESSION_REPLACED_NOTICE } from '@/lib/gatewayAccess';

const loginPath = `/login?notice=${SESSION_REPLACED_NOTICE}`;

export function ReplacedSessionOnce({ replaced }: { replaced: boolean }) {
  const started = useRef(false);

  useEffect(() => {
    if (!replaced || started.current) {
      return;
    }
    started.current = true;
    const marked = window.sessionStorage.getItem(SESSION_REPLACED_MARK) === '1';
    window.sessionStorage.setItem(SESSION_REPLACED_MARK, '1');
    if (marked) {
      window.location.replace(loginPath);
      return;
    }
    void fetch('/api/auth/retire', { method: 'POST' }).finally(() => {
      window.location.replace(loginPath);
    });
  }, [replaced]);

  return null;
}
