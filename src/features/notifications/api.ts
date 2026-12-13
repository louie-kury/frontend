import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const unreadCountSchema = z.object({ unreadCount: z.number().int().nonnegative() });

const notificationSchema = z.object({
  notificationId: z.string(),
  type: z.string(),
  content: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
  target: z.object({ type: z.string(), id: z.string() }).nullable(),
});

const inboxSchema = z.object({
  content: z.array(notificationSchema),
  hasNext: z.boolean(),
});

export type NotificationPage = z.infer<typeof inboxSchema>;

function requestOptions(session: ApiSession) {
  return {
    headers: { Authorization: `Bearer ${session.token}` },
    cache: 'no-store' as const,
    timeout: 5000,
  };
}

export async function fetchUnreadCount(session: ApiSession) {
  const result = await springFetch.get<unknown>(
    matchApiUrl.notification.unreadCount,
    requestOptions(session),
  );
  const count = unreadCountSchema.safeParse(result.data);
  if (result.success && count.success) return { ok: true as const, data: count.data };
  const unauthorized =
    result.code === 401 || result.code === 'UNAUTHORIZED' || result.errorCode === 'UNAUTHORIZED';
  return { ok: false as const, status: unauthorized ? 401 : 502 };
}

export async function fetchNotificationPage(session: ApiSession, page: number) {
  const result = await springFetch.get<unknown>(matchApiUrl.notification.notifications, {
    ...requestOptions(session),
    params: { page, size: 20 },
  });
  const inbox = inboxSchema.safeParse(result.data);
  return result.success && inbox.success ? inbox.data : null;
}

export async function markNotificationRead(session: ApiSession, notificationId: string) {
  const result = await springFetch.patch<unknown>(
    matchApiUrl.notification.read(notificationId),
    undefined,
    requestOptions(session),
  );
  const notification = notificationSchema.safeParse(result.data);
  if (
    result.success &&
    notification.success &&
    notification.data.read &&
    notification.data.notificationId.toLowerCase() === notificationId.toLowerCase()
  ) {
    return { ok: true as const, data: notification.data };
  }

  const unauthorized =
    result.code === 401 || result.code === 'UNAUTHORIZED' || result.errorCode === 'UNAUTHORIZED';
  if (unauthorized) return { ok: false as const, status: 401 };
  const notFound =
    result.code === 404 || result.code === 'NOT_FOUND' || result.errorCode === 'NOT_FOUND';
  return { ok: false as const, status: notFound ? 404 : 502 };
}
