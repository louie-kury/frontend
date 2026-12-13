'use client';

import { useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

export function MyAvatar({
  name,
  size = 72,
  imageUrl,
}: {
  name: string;
  size?: number;
  imageUrl?: string;
}) {
  const { authenticatedProfileImageUrl } = useAuth();
  const src = imageUrl?.trim() || authenticatedProfileImageUrl;
  const [failedSrc, setFailedSrc] = useState('');
  const initial = name.trim().slice(0, 1) || '김';
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#efe4dc] font-bold text-[#4e3b3d]"
      style={{ width: size, height: size, fontSize: size > 64 ? 28 : 18 }}
    >
      {src && src !== failedSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        initial
      )}
    </span>
  );
}
