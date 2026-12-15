'use client';

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from 'react';
import { createPortal } from 'react-dom';
import Link from '@/components/ui/app-link';
import { leaveSignedInSession } from '@/components/auth/leave-session';
import { Bell, ChevronRight, LogOut, MapPin, MessageCircle, Pencil, UserRound } from 'lucide-react';
import { IconImage } from '@/components/atoms/icon-image';
import { LogoutConfirm } from '@/components/molecules/logout-confirm';
import { useAuth, type AuthViewer } from '@/components/providers/AuthProvider';
import { Text } from '@/components/ui/type';

const menu = [
  { href: '/my', label: '마이페이지', icon: UserRound },
  { href: '/my/profile/edit', label: '내 정보 수정', icon: Pencil },
  { href: '/find', label: '병원·수의사 찾기', icon: MapPin },
  { href: '/community', label: '커뮤니티', icon: MessageCircle },
  { href: '/notices', label: '공지사항', icon: Bell },
];

type MenuAnchor = { top: number; right: number };

function menuAnchor(button: HTMLButtonElement | null): MenuAnchor | null {
  const screen = document.getElementById('app-screen');
  if (!screen || !button) return null;
  const screenRect = screen.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  return {
    top: buttonRect.bottom - screenRect.top + 8,
    right: screenRect.right - buttonRect.right,
  };
}

export function UserProfileButton() {
  const { user, clearSession } = useAuth();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<MenuAnchor | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [loggingOut, startLogout] = useTransition();
  const label = user ? `${user.name} 회원 정보` : '회원 정보';

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => setAnchor(menuAnchor(buttonRef.current));
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function logout() {
    startLogout(async () => {
      clearSession();
      await leaveSignedInSession();
    });
  }

  const screen =
    open && typeof document !== 'undefined' ? document.getElementById('app-screen') : null;
  const menuLayer = open ? (
    <>
      <button
        type="button"
        aria-label="회원 정보 닫기"
        className={`${screen ? 'absolute' : 'fixed'} inset-0 z-40 cursor-default`}
        onClick={() => setOpen(false)}
      />
      <div
        role="menu"
        className="absolute z-50 w-[272px] overflow-y-auto rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9] shadow-[0_18px_40px_rgba(78,59,61,0.16)]"
        style={
          anchor
            ? {
                top: anchor.top,
                right: anchor.right,
                maxHeight: `calc(100% - ${anchor.top}px - 8px)`,
              }
            : { top: 48, right: 0 }
        }
      >
        {user ? (
          <ProfileDetail user={user} onNavigate={() => setOpen(false)} />
        ) : (
          <SignedOutDetail onNavigate={() => setOpen(false)} />
        )}
        <div className="border-t border-[#efe4dc] p-2">
          {user ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => setConfirming(true)}
              className="flex h-11 w-full items-center gap-2.5 rounded-2xl px-2.5 text-sm font-bold text-[#b14040] hover:bg-[#f8ece8]"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#f8ece8]">
                <LogOut aria-hidden size={16} />
              </span>
              로그아웃
            </button>
          ) : (
            <Link
              href="/login"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex h-11 items-center justify-center rounded-2xl bg-[#4e3b3d] text-sm font-bold text-white"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </>
  ) : null;

  return (
    <div className="relative flex justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((current) => !current)}
        className="relative z-30 flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-white"
      >
        <ProfilePhoto user={user} size={36} />
      </button>
      {menuLayer && screen ? createPortal(menuLayer, screen) : menuLayer}
      <LogoutConfirm
        open={confirming}
        pending={loggingOut}
        onCancel={() => setConfirming(false)}
        onConfirm={logout}
      />
    </div>
  );
}

function ProfileDetail({ user, onNavigate }: { user: AuthViewer; onNavigate: () => void }) {
  return (
    <>
      <div className="flex items-center gap-3 bg-[#f7e7db] px-4 py-4">
        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white">
          <ProfilePhoto user={user} size={48} />
        </span>
        <span className="min-w-0">
          <Text weight="bold" className="block truncate">
            {user.name}
          </Text>
          <Text size="caption" tone="muted" className="mt-0.5 block truncate">
            {user.email && user.email !== user.name ? user.email : '로그인된 계정'}
          </Text>
        </span>
      </div>
      <MenuLinks onNavigate={onNavigate} />
    </>
  );
}

function SignedOutDetail({ onNavigate }: { onNavigate: () => void }) {
  return (
    <>
      <div className="px-4 pt-4 pb-2">
        <Text weight="bold">회원 정보</Text>
        <Text size="caption" tone="muted" className="mt-1 block">
          로그인하면 이름과 이메일을 볼 수 있어요.
        </Text>
      </div>
      <MenuLinks onNavigate={onNavigate} />
    </>
  );
}

function MenuLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="flex flex-col gap-0.5 px-2 py-2">
      {menu.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              role="menuitem"
              onClick={onNavigate}
              className="flex h-11 items-center gap-2.5 rounded-2xl px-2.5 text-sm font-bold text-[#352c32] hover:bg-[#f7e7db]"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#f3ebe7] text-[#77565e]">
                <Icon aria-hidden size={16} />
              </span>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              <ChevronRight aria-hidden size={16} className="text-[#c4b4ae]" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ProfilePhoto({ user, size }: { user: AuthViewer | null; size: number }) {
  const [failed, setFailed] = useState(false);
  const src = user?.profileImageUrl ?? '';
  if (!src || failed) {
    const initial = user?.name.trim().slice(0, 1) || '';
    if (!initial) {
      return <IconImage src="/home/icon-my.png" alt="" size={size} />;
    }
    return (
      <span
        className="flex items-center justify-center bg-[#77565e] font-bold text-white"
        style={{ width: size, height: size, fontSize: size > 40 ? 20 : 14 }}
      >
        {initial}
      </span>
    );
  }
  return (
    // Profile photos come from the signed-in account and are not a fixed local asset.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      className="object-cover"
      style={{ width: size, height: size }}
    />
  );
}
