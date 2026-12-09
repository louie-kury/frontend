import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { AuthProvider, type AuthViewer } from '@/components/providers/AuthProvider';
import { authOptions } from '@/lib/authOptions';
import { verifyAccessToken } from '@/lib/accessJwt';

export default async function AuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await shellSession();
  return (
    <AuthProvider accessToken={session.accessToken} user={session.user}>
      {children}
    </AuthProvider>
  );
}

async function shellSession() {
  const empty = { accessToken: null, user: null };
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return empty;
  }
  try {
    const session = await getServerSession(authOptions);
    const accessToken = session?.accessToken ?? '';
    if (!accessToken || !(await verifyAccessToken(accessToken))) {
      return empty;
    }
    const account = session?.user;
    const user: AuthViewer | null = account?.id
      ? {
          name: account.name || account.email || '회원',
          email: account.email ?? '',
          profileImageUrl: account.profileImageUrl ?? '',
        }
      : null;
    return { accessToken, user };
  } catch (error) {
    unstable_rethrow(error);
    return empty;
  }
}
