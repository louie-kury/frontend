import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string;
    springAccessToken?: string;
    refreshToken?: string;
    expiresIn?: number;
    id?: string;
    profileImageUrl?: string;
  }
}

declare module 'next-auth' {
  interface Session {
    accessToken: string;
    springAccessToken?: string;
    expiresIn: number;
    user: {
      id: string;
      email: string;
      name: string;
      profileImageUrl?: string;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    profileImageUrl: string;
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    role: string;
    platformRole: string;
    avatarUrl: string;
    presenceStatus: string;
    statusMessage: string;
    accountStatus: string;
    companyId: string;
  }
}
