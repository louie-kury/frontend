import { connection } from 'next/server';
import { readRequestSession } from '@/lib/requestSession';

export async function readAccessToken() {
  await connection();
  return (await readRequestSession())?.accessToken ?? null;
}
