import { matchApiUrl } from '@/config/apiuri';

type RouteContext = { params: Promise<{ mediaId: string }> };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, context: RouteContext) {
  const { mediaId } = await context.params;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
  if (!uuid.test(mediaId) || !base) {
    return new Response(null, { status: 404 });
  }
  const upstream = await fetch(`${base}${matchApiUrl.media.file(mediaId)}`, {
    cache: 'no-store',
  }).catch(() => null);
  if (!upstream?.ok) {
    return new Response(null, { status: upstream?.status === 404 ? 404 : 502 });
  }
  return new Response(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
      'Cache-Control': upstream.headers.get('cache-control') || 'private, max-age=3600',
    },
  });
}
