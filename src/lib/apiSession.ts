import { connection } from 'next/server';
import { readRequestSession } from '@/lib/requestSession';

export type ApiSession = {
  token: string;
  accountId: string;
};

export async function readApiSession(): Promise<ApiSession | null> {
  await connection();
  const session = await readRequestSession();
  return session ? { token: session.accessToken, accountId: session.user.id } : null;
}
