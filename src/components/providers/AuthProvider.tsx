'use client';

import { createContext, useCallback, useContext, useState, useSyncExternalStore } from 'react';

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
  sessionKey: string | null;
  isLoggedIn: boolean;
  hasApiSession: boolean;
  user: AuthViewer | null;
  authenticatedProfileImageUrl: string;
  clearSession: () => void;
  setProfileImage: (url: string) => void;
};

const AuthContext = createContext<AuthContextValue>({
  sessionKey: null,
  isLoggedIn: false,
  hasApiSession: false,
  user: null,
  authenticatedProfileImageUrl: '',
  clearSession: () => {},
  setProfileImage: () => {},
});

export function AuthProvider({
  sessionKey,
  hasApiSession,
  user,
  children,
}: {
  sessionKey: string | null;
  hasApiSession: boolean;
  user: AuthViewer | null;
  children: React.ReactNode;
}) {
  const [hiddenSession, setHiddenSession] = useState<string | null>(null);
  const [photoOverride, setPhotoOverride] = useState<string | null>(null);
  const storedPhoto = useSyncExternalStore(subscribeStoredPhoto, readStoredPhoto, () => '');
  const signedOut = hiddenSession !== null && hiddenSession === sessionKey;
  const activeSession = signedOut ? null : sessionKey;

  const setProfileImage = useCallback((url: string) => {
    setPhotoOverride(url);
    window.sessionStorage.setItem(PHOTO_KEY, url);
  }, []);

  const viewer =
    signedOut || !user
      ? null
      : {
          ...user,
          profileImageUrl: photoOverride || user.profileImageUrl || storedPhoto,
        };
  const value = {
    sessionKey: activeSession,
    isLoggedIn: Boolean(activeSession),
    hasApiSession: Boolean(activeSession) && hasApiSession,
    user: viewer,
    authenticatedProfileImageUrl: activeSession ? (user?.profileImageUrl ?? '') : '',
    clearSession: () => setHiddenSession(sessionKey),
    setProfileImage,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
