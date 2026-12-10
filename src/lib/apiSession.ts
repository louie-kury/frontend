import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';

const accountUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ApiSession = {
  token: string;
  accountId: string;
};

export async function readApiSession(): Promise<ApiSession | null> {
  await connection();
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return null;
  }
  try {
    const session = await getServerSession(authOptions);
    const token = session?.springAccessToken ?? '';
    if (!token) {
      return null;
    }
    const accountId = session?.user?.id ?? '';
    return { token, accountId: accountUuid.test(accountId) ? accountId : '' };
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
