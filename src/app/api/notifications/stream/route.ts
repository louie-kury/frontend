import { matchApiUrl } from '@/config/apiuri';
import { readApiSession } from '@/lib/apiSession';

export async function GET(request: Request) {
  const session = await readApiSession();
  if (!session) return new Response(null, { status: 401 });

  const base = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
  if (!base) return new Response(null, { status: 503 });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  const upstream = await fetch(`${base}${matchApiUrl.notification.stream}`, {
    cache: 'no-store',
    headers: { Accept: 'text/event-stream', Authorization: `Bearer ${session.token}` },
    redirect: 'error',
    signal: AbortSignal.any([request.signal, controller.signal]),
  }).catch(() => null);
  clearTimeout(timeout);

  if (
    !upstream?.ok ||
    !upstream.body ||
    !upstream.headers.get('content-type')?.toLowerCase().startsWith('text/event-stream')
  ) {
    await upstream?.body?.cancel().catch(() => {});
    return new Response(null, { status: upstream?.status === 401 ? 401 : 503 });
  }

  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'private, no-store, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
