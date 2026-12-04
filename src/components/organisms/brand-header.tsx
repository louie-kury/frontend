'use client';

import Link from 'next/link';
import { IconImage } from '@/components/atoms/icon-image';
import { useAuth } from '@/components/providers/AuthProvider';

export function BrandHeader({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { isLoggedIn } = useAuth();
  const text = tone === 'light' ? 'text-white' : 'text-[#4e3b3d]';
  const caption = tone === 'light' ? 'text-[#edf4f0]' : 'text-[#7d6969]';
  const loginClass = tone === 'light' ? 'bg-white/25 text-white' : 'bg-[#4e3b3d] text-white';
  return (
    <div className="flex h-10 items-center gap-3 px-6">
      <p className={`text-[27px] leading-[1.45] font-bold whitespace-nowrap ${text}`}>ㅅㄷㅌ</p>
      <p className={`min-w-0 flex-1 truncate text-[11px] leading-[1.45] font-medium ${caption}`}>
        작은 질문도 반가워요
      </p>
      {isLoggedIn ? null : (
        <Link
          href="/login"
          className={`flex h-8 shrink-0 items-center rounded-full px-3 text-xs font-bold ${loginClass}`}
        >
          로그인
        </Link>
      )}
      <IconImage src="/home/icon-heart.png" alt="" size={28} />
    </div>
  );
}
