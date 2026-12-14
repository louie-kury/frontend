import { Suspense } from 'react';
import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { AuthProvider, type AuthViewer } from '@/components/providers/AuthProvider';
import { NotificationProvider } from '@/components/providers/NotificationProvider';
import { ProfilePhotoSync } from '@/components/providers/profile-photo-sync';
import { springMemberAdapter } from '@/domains/my/infrastructure/spring/memberAdapter';
import { authOptions } from '@/lib/authOptions';
import { readRequestSession } from '@/lib/requestSession';

export default async function AuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await shellSession();
  return (
    <AuthProvider
      sessionKey={session.sessionKey}
      hasApiSession={session.hasApiSession}
      user={session.user}
    >
      <NotificationProvider>
        {session.accountId ? (
          <Suspense fallback={null}>
            <DeferredProfilePhoto accountId={session.accountId} />
          </Suspense>
        ) : null}
        {children}
      </NotificationProvider>
    </AuthProvider>
  );
}

async function DeferredProfilePhoto({ accountId }: { accountId: string }) {
  const url = await currentProfilePhoto(accountId);
  return <ProfilePhotoSync url={url} />;
}

async function currentProfilePhoto(accountId: string) {
  const api = await readRequestSession();
  if (!api || api.user.id !== accountId) return '';
  try {
    const profile = await springMemberAdapter.readProfile({
      token: api.accessToken,
      accountId: api.user.id,
    });
    return profile.ok ? (profile.profile?.profileImageUrl ?? '') : '';
  } catch {
    return '';
  }
}

function viewerFrom(account: {
  id: string;
  name?: string | null;
  email?: string | null;
  profileImageUrl?: string | null;
}): AuthViewer {
  return {
    name: account.name || account.email || '회원',
    email: account.email ?? '',
    profileImageUrl: account.profileImageUrl || '',
  };
}

async function shellSession() {
  const empty = { sessionKey: null, hasApiSession: false, user: null, accountId: '' };
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return empty;
  }
  try {
    const session = await getServerSession(authOptions);
    if (session?.authenticated && session.user?.id) {
      return {
        sessionKey: `${session.user.id}:${session.expires}`,
        hasApiSession: true,
        accountId: session.user.id,
        user: viewerFrom(session.user),
      };
    }
    const stored = await readRequestSession();
    if (!stored) return empty;
    return {
      sessionKey: `${stored.user.id}:${stored.expiresAt}`,
      hasApiSession: true,
      accountId: stored.user.id,
      user: viewerFrom(stored.user),
    };
  } catch (error) {
    unstable_rethrow(error);
    return empty;
  }
}
