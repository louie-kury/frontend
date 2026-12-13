import { connection } from 'next/server';
import { readRequestSession } from '@/lib/requestSession';

export async function readCurrentUser() {
  await connection();
  const session = await readRequestSession();
  const user = session?.user;
  if (!user?.id) {
    return null;
  }
  return {
    id: user.id,
    email: user.email ?? '',
    name: user.name || user.email || '회원',
  };
}
