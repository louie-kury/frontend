import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { RETURN_TO_COOKIE, returnToCookieOptions } from '@/lib/returnTo';
import { requestSessionId } from '@/lib/requestSession';
import { deleteServerSession } from '@/lib/serverSession';

function sameDevHost(origin: string) {
  try {
    const host = new URL(origin).hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '192.168.10.168';
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const expectedOrigin = new URL(process.env.NEXTAUTH_URL ?? request.url).origin;
  if (!origin || (origin !== expectedOrigin && !sameDevHost(origin))) {
    return new Response(null, { status: 403 });
  }
  await connection();
  try {
    await deleteServerSession(await requestSessionId());
  } catch {
    return new Response(null, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  const jar = await cookies();
  for (const cookie of jar.getAll()) {
    if (!cookie.name.includes('session-token')) {
      continue;
    }
    jar.set(cookie.name, '', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
      secure: cookie.name.startsWith('__Secure-') || cookie.name.startsWith('__Host-'),
    });
  }
  jar.set(RETURN_TO_COOKIE, '', { ...returnToCookieOptions(), maxAge: 0 });
  return new Response(null, { status: 204 });
}
