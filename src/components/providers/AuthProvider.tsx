'use client';

import { createContext, useContext, useState, useSyncExternalStore } from 'react';

export type AuthViewer = {
  name: string;
  email: string;
  profileImageUrl: string;
};

const PHOTO_KEY = 'louie-profile-photo';

function readStoredPhoto() {
  return window.sessionStorage.getItem(PHOTO_KEY) ?? '';
}

function subscribeStoredPhoto(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

type AuthContextValue = {
  accessToken: string | null;
  isLoggedIn: boolean;
  hasApiSession: boolean;
  user: AuthViewer | null;
  authenticatedProfileImageUrl: string;
  clearSession: () => void;
  setProfileImage: (url: string) => void;
};

const AuthContext = createContext<AuthContextValue>({
  accessToken: null,
  isLoggedIn: false,
  hasApiSession: false,
  user: null,
  authenticatedProfileImageUrl: '',
  clearSession: () => {},
  setProfileImage: () => {},
});

export function AuthProvider({
  accessToken,
  hasApiSession,
  user,
  children,
}: {
  accessToken: string | null;
  hasApiSession: boolean;
  user: AuthViewer | null;
  children: React.ReactNode;
}) {
  const [hiddenToken, setHiddenToken] = useState<string | null>(null);
  const [photoOverride, setPhotoOverride] = useState<string | null>(null);
  const storedPhoto = useSyncExternalStore(subscribeStoredPhoto, readStoredPhoto, () => '');
  const signedOut = hiddenToken !== null && hiddenToken === accessToken;
  const activeToken = signedOut ? null : accessToken;

  function setProfileImage(url: string) {
    setPhotoOverride(url);
    window.sessionStorage.setItem(PHOTO_KEY, url);
  }

  const viewer =
    signedOut || !user
      ? null
      : { ...user, profileImageUrl: photoOverride ?? (storedPhoto || user.profileImageUrl) };
  const value = {
    accessToken: activeToken,
    isLoggedIn: Boolean(activeToken),
    hasApiSession: Boolean(activeToken) && hasApiSession,
    user: viewer,
    authenticatedProfileImageUrl: activeToken ? (user?.profileImageUrl ?? '') : '',
    clearSession: () => setHiddenToken(accessToken),
    setProfileImage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
