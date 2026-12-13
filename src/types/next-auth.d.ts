import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth/jwt' {
  interface JWT {
    sessionId?: string;
    expiresAt?: number;
  }
}

declare module 'next-auth' {
  interface Session {
    authenticated: boolean;
    user: {
      id: string;
      email: string;
      name: string;
      profileImageUrl?: string;
    };
  }
  interface User {
    sessionId?: string;
    expiresAt?: number;
  }
}
