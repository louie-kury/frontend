'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { useLinkStatus } from 'next/link';
import { AppLoading } from '@/components/templates/route-skeleton';

let destination: string | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return destination;
}

export function LinkPending({ href }: { href: string }) {
  const { pending } = useLinkStatus();
  useLayoutEffect(() => {
    if (!pending || !href.startsWith('/')) return;
    destination = href;
    emit();
    return () => {
      if (destination === href) {
        destination = null;
        emit();
      }
    };
  }, [href, pending]);
  return null;
}

export function NavigationVeil() {
  const href = useSyncExternalStore(subscribe, snapshot, () => null);
  if (!href) return null;
  return (
    <div className="fixed inset-0 z-[80] bg-[#faf6f2]">
      <AppLoading pathname={href} />
    </div>
  );
}
