import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import KakaoProvider from 'next-auth/providers/kakao';
import { authenticate, authenticateSocial } from '@/domains/auth/application/authenticate';
import { authGateway } from '@/domains/auth/composition';
import { socialLoginError } from '@/domains/auth/domain/social-login';
import { createServerSession, deleteServerSession, readServerSession } from '@/lib/serverSession';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: 'jwt' },
  pages: { signIn: '/login', error: '/login' },
  logger: {
    error() {
      console.error('AUTH_REQUEST_FAILED');
    },
    warn() {
      console.warn('AUTH_CONFIGURATION_WARNING');
    },
    debug() {},
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Login ID', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const result = await authenticate(authGateway, {
          email: credentials.email,
          password: credentials.password,
        });
        if (!result.ok) throw new Error('CREDENTIALS_LOGIN_FAILED');
        const sessionId = await createServerSession(result.user);
        return { id: result.user.id, sessionId, expiresAt: result.user.expiresAt };
      },
    }),
    KakaoProvider({
      clientId: process.env.KAKAO_CLIENT_ID ?? '',
      clientSecret: process.env.KAKAO_CLIENT_SECRET ?? '',
      authorization: {
        url: 'https://kauth.kakao.com/oauth/authorize',
        params: { scope: 'profile_nickname,profile_image,account_email' },
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!account || (account.provider !== 'kakao' && account.provider !== 'google')) return true;
      try {
        const result = await authenticateSocial(authGateway, {
          provider: account.provider,
          providerAccessToken: account.access_token ?? '',
          providerAccountId: account.providerAccountId,
          name: user.name && user.name.length <= 100 ? user.name : undefined,
        });
        if (!result.ok) return `/login?error=${result.error}`;
        user.sessionId = await createServerSession(result.user);
        user.expiresAt = result.user.expiresAt;
        return true;
      } catch {
        return `/login?error=${socialLoginError(null)}`;
      }
    },
    async jwt({ token, user }) {
      if (user) return { sessionId: user.sessionId, expiresAt: user.expiresAt };
      // 이전 토큰 포함 쿠키는 마이그레이션하지 않고 재로그인을 요구한다.
      return { sessionId: token.sessionId, expiresAt: token.expiresAt };
    },
    async session({ session, token }) {
      const stored = await readServerSession(token.sessionId);
      return {
        expires: stored ? new Date(stored.expiresAt * 1000).toISOString() : session.expires,
        authenticated: Boolean(stored),
        user: stored?.user ?? { id: '', email: '', name: '', profileImageUrl: '' },
      };
    },
    async redirect({ url, baseUrl }) {
      const target = new URL(url, baseUrl);
      return target.origin === new URL(baseUrl).origin ? target.href : baseUrl;
    },
  },
  events: {
    async signOut({ token }) {
      await deleteServerSession(token?.sessionId);
    },
  },
};
