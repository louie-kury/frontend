'use client';

import { useState, useTransition } from 'react';
import Link from '@/components/ui/app-link';
import { Bell } from 'lucide-react';
import { leaveSignedInSession } from '@/components/auth/leave-session';
import { IconImage } from '@/components/atoms/icon-image';
import { LogoutConfirm } from '@/components/molecules/logout-confirm';
import { useAuth } from '@/components/providers/AuthProvider';
import { useNotifications } from '@/components/providers/NotificationProvider';

export function BrandHeader({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const { isLoggedIn, clearSession } = useAuth();
  const { unreadCount } = useNotifications();
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, startLogout] = useTransition();
  const text = tone === 'light' ? 'text-white' : 'text-[#4e3b3d]';
  const caption = tone === 'light' ? 'text-[#edf4f0]' : 'text-[#7d6969]';
  const loginClass = tone === 'light' ? 'bg-white/25 text-white' : 'bg-[#4e3b3d] text-white';

  function logout() {
    startLogout(async () => {
      clearSession();
      await leaveSignedInSession();
    });
  }

  return (
    <div className="flex h-10 items-center gap-3 px-6">
      <p className={`text-[27px] leading-[1.45] font-bold whitespace-nowrap ${text}`}>PawInTalk</p>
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
      {isLoggedIn ? (
        <Link
          href="/my/notifications"
          aria-label={unreadCount ? `알림함, 미읽음 ${unreadCount}개` : '알림함'}
          className={`relative flex size-8 shrink-0 items-center justify-center ${text}`}
        >
          <Bell size={21} aria-hidden="true" />
          {unreadCount > 0 ? (
            <span className="absolute -top-1 -right-1 min-w-4 rounded-full bg-[#c4513a] px-1 text-center text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          ) : null}
        </Link>
      ) : null}
      {isLoggedIn ? (
        <button
          type="button"
          aria-label="로그아웃"
          disabled={loggingOut}
          onClick={() => setConfirming(true)}
          className="flex size-8 shrink-0 items-center justify-center disabled:opacity-60"
        >
          <IconImage src="/home/icon-heart.png" alt="" size={28} />
        </button>
      ) : (
        <IconImage src="/home/icon-heart.png" alt="" size={28} />
      )}
      <LogoutConfirm
        open={confirming}
        pending={loggingOut}
        onCancel={() => setConfirming(false)}
        onConfirm={logout}
      />
    </div>
  );
}
