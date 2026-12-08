'use server';

import { cookies } from 'next/headers';
import { RETURN_TO_COOKIE, decodeReturnTo, returnToCookieOptions } from '@/lib/returnTo';

export async function consumeReturnPath() {
  const jar = await cookies();
  const path = decodeReturnTo(jar.get(RETURN_TO_COOKIE)?.value);
  jar.set(RETURN_TO_COOKIE, '', { ...returnToCookieOptions(), maxAge: 0 });
  return path;
}
