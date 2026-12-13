'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconImage } from '@/components/atoms/icon-image';
import { useAuth, type AuthViewer } from '@/components/providers/AuthProvider';
import { Text } from '@/components/ui/type';

export function UserProfileButton() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const label = user ? `${user.name} 회원 정보` : '회원 정보';

  return (
    <div className="relative flex justify-center">
      {open ? (
        <button
          type="button"
          aria-label="회원 정보 닫기"
          className="fixed inset-0 z-20 cursor-default"
          onClick={() => setOpen(false)}
        />
      ) : null}
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative z-30 flex size-9 items-center justify-center overflow-hidden rounded-full bg-white ring-2 ring-white"
      >
        <ProfilePhoto user={user} size={36} />
      </button>
      {open ? (
        <div className="absolute top-12 right-0 z-30 w-56 rounded-2xl bg-white p-3.5 shadow-[0_12px_28px_rgba(53,44,50,0.16)]">
          {user ? <ProfileDetail user={user} /> : <SignedOutDetail />}
        </div>
      ) : null}
    </div>
  );
}

function ProfileDetail({ user }: { user: AuthViewer }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="flex size-14 items-center justify-center overflow-hidden rounded-full bg-[#f0e5e1]">
        <ProfilePhoto user={user} size={56} />
      </span>
      <Text weight="bold">{user.name}</Text>
      {user.email && user.email !== user.name ? (
        <Text size="caption" tone="muted">
          {user.email}
        </Text>
      ) : null}
      <Link href="/my" className="text-xs leading-[18px] font-bold text-[#77565e]">
        마이페이지
      </Link>
      <Link href="/find" className="text-xs leading-[18px] font-bold text-[#77565e]">
        병원·수의사 찾기
      </Link>
      <Link href="/community" className="text-xs leading-[18px] font-bold text-[#77565e]">
        커뮤니티
      </Link>
      <Link href="/notices" className="text-xs leading-[18px] font-bold text-[#77565e]">
        공지사항
      </Link>
      <Link href="/my/profile/edit" className="text-xs leading-[18px] font-bold text-[#77565e]">
        내 정보 수정
      </Link>
    </div>
  );
}

function SignedOutDetail() {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Text weight="bold">회원 정보</Text>
      <Text size="caption" tone="muted">
        로그인하면 이름과 이메일을 볼 수 있어요.
      </Text>
      <Link href="/my" className="text-xs leading-[18px] font-bold text-[#77565e]">
        마이페이지
      </Link>
      <Link href="/find" className="text-xs leading-[18px] font-bold text-[#77565e]">
        병원·수의사 찾기
      </Link>
      <Link href="/community" className="text-xs leading-[18px] font-bold text-[#77565e]">
        커뮤니티
      </Link>
      <Link href="/notices" className="text-xs leading-[18px] font-bold text-[#77565e]">
        공지사항
      </Link>
      <Link href="/login" className="text-xs leading-[18px] font-bold text-[#77565e]">
        로그인
      </Link>
    </div>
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
