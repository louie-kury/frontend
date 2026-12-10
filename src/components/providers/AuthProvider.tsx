'use client';

import { createContext, useContext, useEffect, useState } from 'react';

export type AuthViewer = {
  name: string;
  email: string;
  profileImageUrl: string;
};

const PHOTO_KEY = 'louie-profile-photo';

type AuthContextValue = {
  accessToken: string | null;
  isLoggedIn: boolean;
  user: AuthViewer | null;
  clearSession: () => void;
  setProfileImage: (url: string) => void;
};

const AuthContext = createContext<AuthContextValue>({
  accessToken: null,
  isLoggedIn: false,
  user: null,
  clearSession: () => {},
  setProfileImage: () => {},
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
  const [photoOverride, setPhotoOverride] = useState('');
  const signedOut = hiddenToken !== null && hiddenToken === accessToken;
  const activeToken = signedOut ? null : accessToken;

  useEffect(() => {
    const stored = window.sessionStorage.getItem(PHOTO_KEY) ?? '';
    if (stored) {
      setPhotoOverride(stored);
    }
  }, []);

  function setProfileImage(url: string) {
    setPhotoOverride(url);
    window.sessionStorage.setItem(PHOTO_KEY, url);
  }

  const viewer =
    signedOut || !user ? null : { ...user, profileImageUrl: photoOverride || user.profileImageUrl };
  const value = {
    accessToken: activeToken,
    isLoggedIn: Boolean(activeToken),
    user: viewer,
    clearSession: () => setHiddenToken(accessToken),
    setProfileImage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
