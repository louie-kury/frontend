import { markNotificationRead } from '@/features/notifications/api';
import { readApiSession } from '@/lib/apiSession';

type RouteContext = { params: Promise<{ notificationId: string }> };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function PATCH(_request: Request, context: RouteContext) {
  const session = await readApiSession();
  if (!session) return new Response(null, { status: 401 });

  const { notificationId } = await context.params;
  if (!uuid.test(notificationId)) return new Response(null, { status: 404 });

  const notification = await markNotificationRead(session, notificationId);
  return notification.ok
    ? Response.json(notification.data, { headers: { 'Cache-Control': 'private, no-store' } })
    : new Response(null, { status: notification.status });
}
