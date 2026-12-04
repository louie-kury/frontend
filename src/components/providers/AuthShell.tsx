import { connection } from 'next/server';
import { getServerSession } from 'next-auth';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { authOptions } from '@/lib/authOptions';
import { verifyAccessToken } from '@/lib/accessJwt';

export default async function AuthShell({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getServerSession(authOptions);
  const accessToken = session?.accessToken ?? '';
  const verified = accessToken ? await verifyAccessToken(accessToken) : null;

  return <AuthProvider accessToken={verified ? accessToken : null}>{children}</AuthProvider>;
}
