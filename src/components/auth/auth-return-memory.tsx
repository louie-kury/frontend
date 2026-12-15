'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { rememberAuthReturn } from '@/components/auth/auth-return';

export function AuthReturnMemory() {
  const pathname = usePathname() || '/';
  useEffect(() => {
    rememberAuthReturn(pathname, window.location.search);
  }, [pathname]);
  return null;
}
