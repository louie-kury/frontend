'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthHeader, PrimaryButton, TextField } from '@/components/auth/auth-ui';
import { requestLoginId } from '@/domains/recovery/infrastructure/spring/client';
import Link from '@/components/ui/app-link';

export function FindLoginIdScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit() {
    setPending(true);
    const result = await requestLoginId(email);
    setPending(false);
    setMessage(result.message);
    setSent(result.ok);
  }

  return (
    <div className="flex min-h-full flex-col bg-[#faf6f2] text-[#4e3b3d]">
      <AuthHeader title="아이디 찾기" onBack={() => router.push('/login')} />
      <main className="flex flex-1 flex-col px-6 pt-8 pb-10">
        <h1 className="text-[26px] leading-9 font-bold">가입 이메일로 아이디를 보내 드려요</h1>
        <p className="mt-2 text-sm leading-[22px] text-[#8d7266]">
          가입된 계정이 있으면 아이디가 메일로 도착합니다. 계정이 없어도 같은 안내가 표시됩니다.
        </p>
        <div className="mt-8">
          <TextField
            label="이메일"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setMessage('');
              setSent(false);
            }}
          />
        </div>
        {message ? (
          <p
            role="status"
            className={`mt-4 text-sm leading-[22px] ${sent ? 'text-[#4e3b3d]' : 'text-[#c4513a]'}`}
          >
            {message}
          </p>
        ) : null}
        <div className="mt-auto flex flex-col gap-3 pt-10">
          <PrimaryButton type="button" enabled={!pending} onClick={submit}>
            {pending ? '보내는 중' : '아이디 받기'}
          </PrimaryButton>
          {sent ? (
            <Link
              href="/login"
              className="flex h-[58px] items-center justify-center text-sm font-medium"
            >
              로그인으로 돌아가기
            </Link>
          ) : null}
        </div>
      </main>
    </div>
  );
}
