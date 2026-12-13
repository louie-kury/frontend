import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { RETURN_TO_COOKIE, returnToCookieOptions } from '@/lib/returnTo';
import { requestSessionId } from '@/lib/requestSession';
import { deleteServerSession } from '@/lib/serverSession';

export async function POST(request: Request) {
  const expectedOrigin = new URL(process.env.NEXTAUTH_URL ?? request.url).origin;
  if (request.headers.get('origin') !== expectedOrigin) {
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
