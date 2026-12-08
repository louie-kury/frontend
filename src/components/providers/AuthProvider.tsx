'use client';

import { createContext, useContext, useState } from 'react';

export type AuthViewer = {
  name: string;
  email: string;
  profileImageUrl: string;
};

type AuthContextValue = {
  accessToken: string | null;
  isLoggedIn: boolean;
  user: AuthViewer | null;
  clearSession: () => void;
};

const AuthContext = createContext<AuthContextValue>({
  accessToken: null,
  isLoggedIn: false,
  user: null,
  clearSession: () => {},
});

export function AuthProvider({
  accessToken,
  user,
  children,
}: {
  accessToken: string | null;
  user: AuthViewer | null;
  children: React.ReactNode;
}) {
  const [hiddenToken, setHiddenToken] = useState<string | null>(null);
  const signedOut = hiddenToken !== null && hiddenToken === accessToken;
  const activeToken = signedOut ? null : accessToken;
  const value = {
    accessToken: activeToken,
    isLoggedIn: Boolean(activeToken),
    user: signedOut ? null : user,
    clearSession: () => setHiddenToken(accessToken),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
