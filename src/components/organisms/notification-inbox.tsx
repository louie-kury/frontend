'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/providers/AuthProvider';
import { useNotifications } from '@/components/providers/NotificationProvider';
import { Section } from '@/components/ui/section';
import { Text, textClass } from '@/components/ui/type';
import type { NotificationPage } from '@/features/notifications/api';

const noticeDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Seoul',
});

export function NotificationInbox() {
  const { hasApiSession, isLoggedIn } = useAuth();
  const { revision } = useNotifications();
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ page: number; inbox: NotificationPage | null }>();

  useEffect(() => {
    if (!hasApiSession) return;
    const controller = new AbortController();

    async function loadInbox() {
      try {
        const response = await fetch(`/api/notifications?page=${page}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Notification request failed');
        const inbox: NotificationPage = await response.json();
        if (!controller.signal.aborted) setResult({ page, inbox });
      } catch {
        if (!controller.signal.aborted) setResult({ page, inbox: null });
      }
    }

    void loadInbox();
    return () => controller.abort();
  }, [hasApiSession, page, retry, revision]);

  if (!hasApiSession) {
    return (
      <Link href="/login?callbackUrl=/my/notifications" className={textClass({ tone: 'brand' })}>
        {isLoggedIn ? '아이디로 로그인하면 알림을 볼 수 있습니다.' : '로그인하고 알림 보기'}
      </Link>
    );
  }

  if (result?.page !== page) return <Text tone="muted">알림을 불러오는 중입니다.</Text>;
  if (!result.inbox) {
    return (
      <div role="alert">
        <Text tone="danger">알림을 불러오지 못했습니다.</Text>
        <button type="button" onClick={() => setRetry((value) => value + 1)}>
          다시 시도
        </button>
      </div>
    );
  }

  const { content, hasNext } = result.inbox;
  return (
    <>
      {content.length === 0 ? <Text tone="muted">알림이 없습니다.</Text> : null}
      {content.map((notification) => {
        const date = new Date(notification.createdAt);
        return (
          <Section key={notification.notificationId} tone="white" className="space-y-1 p-4">
            <Text weight={notification.read ? 'regular' : 'bold'}>{notification.content}</Text>
            <Text size="caption" tone="muted">
              {Number.isNaN(date.getTime()) ? '' : noticeDate.format(date)}
              {notification.read ? '' : ' · 미읽음'}
            </Text>
          </Section>
        );
      })}
      {page > 0 || hasNext ? (
        <nav aria-label="알림 페이지" className="flex justify-center gap-5">
          <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
            이전
          </button>
          <Text>{page + 1}</Text>
          <button type="button" disabled={!hasNext} onClick={() => setPage(page + 1)}>
            다음
          </button>
        </nav>
      ) : null}
    </>
  );
}
