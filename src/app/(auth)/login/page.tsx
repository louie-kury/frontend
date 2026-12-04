'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthIcon } from '@/components/auth/auth-icon';
import { AuthHeader, FieldLabel, PrimaryButton, TextField } from '@/components/auth/auth-ui';
import { CONTINUE_PATH } from '@/lib/returnTo';

export default function LoginPage() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const ready = userId.trim().length > 0 && password.length > 0;

  async function submitLogin() {
    setMessage('');
    const result = await signIn('credentials', {
      email: userId,
      password,
      redirect: false,
      callbackUrl: '/',
    });
    if (result?.error) {
      setMessage('아이디 또는 비밀번호가 올바르지 않습니다.');
      return;
    }
    window.location.href = result?.url || '/';
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#faf6f2] text-[#4e3b3d]">
      <AuthHeader title="로그인" onBack={() => router.push('/')} />
      <form
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-6 pb-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (ready) {
            void submitLogin();
          }
        }}
      >
        <h1 className="text-[26px] leading-9 font-bold">
          다시 만나서
          <br />
          반가워요
        </h1>
        <p className="mt-2 text-sm text-[#8d7266]">아이디와 비밀번호로 로그인해요.</p>

        <div className="mt-8 flex flex-col gap-4">
          <TextField
            label="아이디"
            name="username"
            autoComplete="username"
            value={userId}
            placeholder="아이디를 입력해주세요"
            onChange={(event) => setUserId(event.target.value)}
          />
          <label className="flex flex-col gap-2">
            <FieldLabel>비밀번호</FieldLabel>
            <span className="flex min-h-14 items-center rounded-xl border border-[#e6d8d2] bg-white pr-1.5 pl-3.5 focus-within:border-[#4e3b3d]">
              <input
                name="password"
                autoComplete="current-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                placeholder="비밀번호를 입력해 주세요"
                onChange={(event) => setPassword(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#8d7266]"
              />
              <button
                type="button"
                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
                className="flex size-11 items-center justify-center"
                onClick={() => setShowPassword((value) => !value)}
              >
                <AuthIcon name="eye-off" width={24} height={24} alt="" />
              </button>
            </span>
          </label>
          {message ? <p className="text-sm text-[#c4513a]">{message}</p> : null}
          <PrimaryButton type="submit" enabled={ready}>
            로그인
          </PrimaryButton>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-[#8d7266]">
          <span className="h-px flex-1 bg-[#e6d8d2]" />
          또는
          <span className="h-px flex-1 bg-[#e6d8d2]" />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => signIn('google', { callbackUrl: CONTINUE_PATH })}
            className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[#e6d8d2] bg-white text-[15px] font-bold"
          >
            <GoogleMark />
            구글로 로그인
          </button>
          <button
            type="button"
            onClick={() => signIn('kakao', { callbackUrl: CONTINUE_PATH })}
            className="flex h-14 items-center justify-center gap-2 rounded-xl bg-[#FEE500] text-[15px] font-bold text-[#3c1e1e]"
          >
            <KakaoMark />
            카카오로 로그인
          </button>
        </div>

        <p className="mt-auto pt-8 text-center text-sm text-[#8d7266]">
          아직 계정이 없나요?{' '}
          <Link href="/signup" className="font-bold text-[#4e3b3d]">
            회원가입
          </Link>
        </p>
      </form>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18Z"
      />
      <path fill="#FBBC05" d="M3.9 10.7a5.4 5.4 0 0 1 0-3.4V5H.9a9 9 0 0 0 0 8l3-2.3Z" />
      <path
        fill="#EA4335"
        d="M9 3.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6Z"
      />
    </svg>
  );
}

function KakaoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#3C1E1E"
        d="M9 1.5C4.3 1.5.6 4.4.6 8c0 2.3 1.5 4.3 3.8 5.5l-.7 3.2a.3.3 0 0 0 .5.3l3.6-2.4c.4 0 .8.1 1.2.1 4.7 0 8.4-2.9 8.4-6.5S13.7 1.5 9 1.5Z"
      />
    </svg>
  );
}
