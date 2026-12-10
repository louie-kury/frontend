'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { SESSION_REPLACED_NOTICE } from '@/lib/gatewayAccess';
import { consumeReturnPath } from '@/lib/returnToAction';

export function SignedInRedirect() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const initialLoggedIn = useRef(isLoggedIn);
  const started = useRef(false);

  useEffect(() => {
    const notice = new URLSearchParams(window.location.search).get('notice');
    if (notice === SESSION_REPLACED_NOTICE) {
      return;
    }
    if (!initialLoggedIn.current || started.current) {
      return;
    }
    started.current = true;
    void consumeReturnPath().then((path) => {
      router.replace(path);
    });
  }, [router]);

  return null;
}
