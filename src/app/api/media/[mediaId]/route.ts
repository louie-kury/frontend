import { connection } from 'next/server';
import { matchApiUrl } from '@/config/apiuri';
import { readRequestSession } from '@/lib/requestSession';

type RouteContext = { params: Promise<{ mediaId: string }> };

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function serveMedia(context: RouteContext, method: 'GET' | 'HEAD') {
  await connection();
  const { mediaId } = await context.params;
  const base = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
  if (!uuid.test(mediaId) || !base) {
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
  const session = await readRequestSession();
  const headers = new Headers();
  if (session?.accessToken) headers.set('Authorization', `Bearer ${session.accessToken}`);
  const upstream = await fetch(`${base}${matchApiUrl.media.file(mediaId)}`, {
    method,
    cache: 'no-store',
    headers,
  }).catch(() => null);
  const type = upstream?.headers.get('content-type') ?? '';
  if (!upstream?.ok || type.includes('json') || type.includes('text')) {
    return new Response(null, {
      status: upstream?.status === 404 ? 404 : upstream?.status === 503 ? 503 : 502,
      headers: { 'Cache-Control': 'no-store' },
    });
  }
  return new Response(upstream.body, {
    headers: {
      'Content-Type': type || 'application/octet-stream',
      'Cache-Control': 'private, no-store',
    },
  });
}

export async function GET(_request: Request, context: RouteContext) {
  return serveMedia(context, 'GET');
}

export async function HEAD(_request: Request, context: RouteContext) {
  return serveMedia(context, 'HEAD');
}
