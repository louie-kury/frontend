'use client';

import { useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

export function ProfilePhotoSync({ url }: { url: string }) {
  const { setProfileImage } = useAuth();
  useEffect(() => {
    if (url) setProfileImage(url);
  }, [setProfileImage, url]);
  return null;
}
