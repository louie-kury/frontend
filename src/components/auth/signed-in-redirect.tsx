'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { validatedCallbackPath } from '@/config/initial';
import { useAuth } from '@/components/providers/AuthProvider';
import { SESSION_REPLACED_NOTICE } from '@/lib/gatewayAccess';
import { consumeReturnPath } from '@/lib/returnToAction';

export function SignedInRedirect() {
  const { isLoggedIn, hasApiSession } = useAuth();
  const router = useRouter();
  const initialSession = useRef({ isLoggedIn, hasApiSession });
  const started = useRef(false);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const requestsAccountLogin =
      window.location.pathname === '/login' &&
      query.has('callbackUrl') &&
      (!initialSession.current.hasApiSession ||
        (query.get('reauth') === '1' && validatedCallbackPath(query.get('callbackUrl')) !== null));
    if (
      query.has('error') ||
      query.get('notice') === SESSION_REPLACED_NOTICE ||
      requestsAccountLogin
    ) {
      return;
    }
    if (!initialSession.current.isLoggedIn || started.current) {
      return;
    }
    started.current = true;
    void consumeReturnPath().then((path) => {
      router.replace(path);
    });
  }, [router]);

  return null;
}
