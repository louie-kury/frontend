import { fetchUnreadCount } from '@/features/notifications/api';
import { readApiSession } from '@/lib/apiSession';

export async function GET() {
  const session = await readApiSession();
  if (!session) return new Response(null, { status: 401 });

  const count = await fetchUnreadCount(session);
  return count.ok
    ? Response.json(count.data, { headers: { 'Cache-Control': 'private, no-store' } })
    : new Response(null, { status: count.status });
}
