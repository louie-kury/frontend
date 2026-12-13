'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

const NotificationContext = createContext({
  unreadCount: 0,
  revision: 0,
  refreshNotifications: () => {},
});

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { accessToken, hasApiSession } = useAuth();

  if (!hasApiSession) return children;

  return <NotificationSession key={accessToken}>{children}</NotificationSession>;
}

function NotificationSession({ children }: { children: React.ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [revision, setRevision] = useState(0);
  const refresh = useRef<() => void>(null);

  useEffect(() => {
    let connection: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let request: AbortController | undefined;
    let stopped = false;

    async function refreshCount() {
      request?.abort();
      const current = new AbortController();
      request = current;
      try {
        const response = await fetch('/api/notifications/unread-count', {
          signal: current.signal,
          cache: 'no-store',
        });
        if (current.signal.aborted) return;
        if (response.status === 401) {
          stopped = true;
          clearTimeout(retry);
          connection?.close();
          setUnreadCount(0);
          setRevision((value) => value + 1);
          return;
        }
        if (!response.ok) return;
        const count: { unreadCount: number } = await response.json();
        if (!current.signal.aborted) setUnreadCount(count.unreadCount);
      } catch {
        // Keep the last known count until the next signal or reconnect.
      }
    }

    function refreshNotifications() {
      if (stopped) return;
      void refreshCount();
      setRevision((value) => value + 1);
    }

    function connect() {
      const stream = new EventSource('/api/notifications/stream');
      connection = stream;
      stream.onopen = refreshNotifications;
      stream.addEventListener('UNREAD_COUNT_CHANGED', refreshNotifications);
      stream.onerror = async () => {
        if (stopped || stream.readyState !== EventSource.CLOSED) return;
        await refreshCount();
        if (!stopped) retry = setTimeout(connect, 10000);
      };
    }

    refresh.current = refreshNotifications;
    void refreshCount();
    connect();

    return () => {
      stopped = true;
      refresh.current = null;
      clearTimeout(retry);
      connection?.close();
      request?.abort();
    };
  }, []);

  return (
    <NotificationContext.Provider
      value={{ unreadCount, revision, refreshNotifications: () => refresh.current?.() }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
