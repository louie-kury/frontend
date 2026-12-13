import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { AuthProvider, type AuthViewer } from '@/components/providers/AuthProvider';
import { NotificationProvider } from '@/components/providers/NotificationProvider';
import { authOptions } from '@/lib/authOptions';

export default async function AuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await shellSession();
  return (
    <AuthProvider
      sessionKey={session.sessionKey}
      hasApiSession={session.hasApiSession}
      user={session.user}
    >
      <NotificationProvider>{children}</NotificationProvider>
    </AuthProvider>
  );
}

async function shellSession() {
  const empty = { sessionKey: null, hasApiSession: false, user: null };
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return empty;
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.authenticated) {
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
    return { sessionKey: `${account.id}:${session.expires}`, hasApiSession: true, user };
  } catch (error) {
    unstable_rethrow(error);
    return empty;
  }
}
