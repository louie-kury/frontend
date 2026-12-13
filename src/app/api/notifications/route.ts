import { fetchNotificationPage } from '@/features/notifications/api';
import { readApiSession } from '@/lib/apiSession';

export async function GET(request: Request) {
  const session = await readApiSession();
  if (!session) return new Response(null, { status: 401 });

  const rawPage = new URL(request.url).searchParams.get('page') ?? '0';
  const page = Number(rawPage);
  if (!/^\d+$/.test(rawPage) || page > 2147483647) {
    return new Response(null, { status: 400 });
  }

  const inbox = await fetchNotificationPage(session, page);
  return inbox
    ? Response.json(inbox, { headers: { 'Cache-Control': 'private, no-store' } })
    : new Response(null, { status: 502 });
}
