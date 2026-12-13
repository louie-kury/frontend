import 'server-only';

import { cookies } from 'next/headers';
import { getToken, type GetTokenParams } from 'next-auth/jwt';
import { readServerSession } from '@/lib/serverSession';

export async function requestSessionId() {
  if (!process.env.NEXTAUTH_SECRET) return undefined;
  const jar = await cookies();
  const req = {
    cookies: Object.fromEntries(jar.getAll().map(({ name, value }) => [name, value])),
    headers: {},
  } as GetTokenParams['req'];
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  return token?.sessionId;
}

export async function readRequestSession() {
  return readServerSession(await requestSessionId());
}
