import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { authOptions } from '@/lib/authOptions';
import { verifyAccessToken } from '@/lib/accessJwt';

export default async function AuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  return <AuthProvider accessToken={await sessionAccessToken()}>{children}</AuthProvider>;
}

async function sessionAccessToken() {
  if (!process.env.NEXTAUTH_SECRET && !process.env.AUTH_SECRET) {
    return null;
  }
  try {
    const session = await getServerSession(authOptions);
    const accessToken = session?.accessToken ?? '';
    if (!accessToken) {
      return null;
    }
    const verified = await verifyAccessToken(accessToken);
    return verified ? accessToken : null;
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }
}
