'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export function MyAvatar({ name, size = 72 }: { name: string; size?: number }) {
  const { user } = useAuth();
  const src = user?.profileImageUrl ?? '';
  const initial = name.trim().slice(0, 1) || '김';
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#efe4dc] font-bold text-[#4e3b3d]"
      style={{ width: size, height: size, fontSize: size > 64 ? 28 : 18 }}
    >
      {src ? (
        // The picture is chosen on this device and is not a fixed remote asset.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );
}
