'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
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

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function NotificationInbox() {
  const router = useRouter();
  const { hasApiSession, isLoggedIn } = useAuth();
  const { revision, refreshNotifications } = useNotifications();
  const [page, setPage] = useState(0);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{ page: number; inbox: NotificationPage | null }>();
  const [readingId, setReadingId] = useState<string | null>(null);
  const [readErrorId, setReadErrorId] = useState<string | null>(null);
  const inboxRequest = useRef<AbortController>(null);
  const readRequest = useRef<AbortController>(null);

  useEffect(() => {
    if (!hasApiSession) return;
    const controller = new AbortController();
    inboxRequest.current = controller;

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

  useEffect(() => {
    return () => readRequest.current?.abort();
  }, []);

  async function openNotification(notificationId: string, href: string) {
    if (readRequest.current) return;
    const controller = new AbortController();
    readRequest.current = controller;
    setReadingId(notificationId);
    setReadErrorId(null);

    try {
      const response = await fetch(
        `/api/notifications/${encodeURIComponent(notificationId)}/read`,
        {
          method: 'PATCH',
          signal: controller.signal,
        },
      );
      if (controller.signal.aborted) return;
      if (!response.ok) throw new Error('Notification read request failed');

      inboxRequest.current?.abort();
      setResult((current) =>
        current?.inbox
          ? {
              ...current,
              inbox: {
                ...current.inbox,
                content: current.inbox.content.map((notification) =>
                  notification.notificationId === notificationId
                    ? { ...notification, read: true }
                    : notification,
                ),
              },
            }
          : current,
      );
      refreshNotifications();
      router.push(href);
    } catch {
      if (!controller.signal.aborted) setReadErrorId(notificationId);
    } finally {
      if (readRequest.current === controller) {
        readRequest.current = null;
        setReadingId(null);
      }
    }
  }

  function changePage(nextPage: number) {
    readRequest.current?.abort();
    setReadErrorId(null);
    setPage(nextPage);
  }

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
        const { notificationId, type, target, read, createdAt } = notification;
        const isComment = type === 'COMMENT' || type === 'REPLY';
        const href =
          isComment && target?.type === 'POST' && uuid.test(target.id)
            ? `/community/${target.id}`
            : '';
        const date = new Date(createdAt);
        const details = (
          <>
            <Text as="span" weight={read ? 'regular' : 'bold'} className="block">
              {notification.content}
            </Text>
            <Text as="span" size="caption" tone="muted" className="block">
              {Number.isNaN(date.getTime()) ? '' : noticeDate.format(date)}
              {read ? '' : ' · 미읽음'}
            </Text>
          </>
        );
        return (
          <Section key={notificationId} tone="white">
            {href ? (
              read ? (
                <Link
                  href={href}
                  onNavigate={() => readRequest.current?.abort()}
                  className="block space-y-1 rounded-[inherit] p-4"
                >
                  {details}
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={readingId !== null}
                  onClick={() => void openNotification(notificationId, href)}
                  className="block w-full space-y-1 rounded-[inherit] p-4 text-left"
                >
                  {details}
                </button>
              )
            ) : (
              <div className="space-y-1 p-4">
                {details}
                {isComment ? (
                  <Text size="caption" tone="muted">
                    원글을 열 수 없습니다.
                  </Text>
                ) : null}
              </div>
            )}
            {readingId === notificationId ? (
              <Text role="status" size="caption" tone="muted" className="px-4 pb-4">
                읽음 처리 중입니다.
              </Text>
            ) : null}
            {readErrorId === notificationId && href && !read ? (
              <div className="space-y-1 px-4 pb-4">
                <Text role="alert" size="caption" tone="danger">
                  읽음 처리에 실패했습니다.
                </Text>
                <button
                  type="button"
                  disabled={readingId !== null}
                  onClick={() => void openNotification(notificationId, href)}
                  className={textClass({ size: 'caption', tone: 'brand' })}
                >
                  다시 시도
                </button>
              </div>
            ) : null}
          </Section>
        );
      })}
      {page > 0 || hasNext ? (
        <nav aria-label="알림 페이지" className="flex justify-center gap-5">
          <button type="button" disabled={page === 0} onClick={() => changePage(page - 1)}>
            이전
          </button>
          <Text>{page + 1}</Text>
          <button type="button" disabled={!hasNext} onClick={() => changePage(page + 1)}>
            다음
          </button>
        </nav>
      ) : null}
    </>
  );
}
