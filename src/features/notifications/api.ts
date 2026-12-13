import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

const unreadCountSchema = z.object({ unreadCount: z.number().int().nonnegative() });

const inboxSchema = z.object({
  content: z.array(
    z.object({
      notificationId: z.string(),
      content: z.string(),
      createdAt: z.string(),
      read: z.boolean(),
    }),
  ),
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
