'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { RouteSkeleton } from '@/components/templates/route-skeleton';
import { consumeReturnPath } from '@/lib/returnToAction';

export function ContinueNav() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    void consumeReturnPath().then((path) => {
      if (!active) {
        return;
      }
      router.replace(path);
      router.refresh();
    });
    return () => {
      active = false;
    };
  }, [router]);

  return <RouteSkeleton />;
}
