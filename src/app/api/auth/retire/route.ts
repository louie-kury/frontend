import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { RETURN_TO_COOKIE, returnToCookieOptions } from '@/lib/returnTo';

export async function POST() {
  await connection();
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
