'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthHeader, PrimaryButton, TextField } from '@/components/auth/auth-ui';
import {
  confirmPasswordReset,
  requestPasswordResetCode,
  verifyPasswordResetCode,
} from '@/domains/recovery/infrastructure/spring/client';
import Link from '@/components/ui/app-link';

type Step = 'account' | 'code' | 'password' | 'done';

export function FindPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('account');
  const [loginId, setLoginId] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function sendCode() {
    setError('');
    setPending(true);
    const result = await requestPasswordResetCode(loginId, email);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError('');
    setNotice(result.message);
    setStep('code');
  }

  async function verify() {
    setError('');
    setPending(true);
    const result = await verifyPasswordResetCode(loginId, email, code);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setResetToken(result.resetToken);
    setError('');
    setNotice('');
    setStep('password');
  }

  async function reset() {
    setError('');
    setPending(true);
    const result = await confirmPasswordReset(loginId, resetToken, password, passwordConfirm);
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setError('');
    setNotice(result.message);
    setStep('done');
  }

  const title = step === 'password' || step === 'done' ? '비밀번호 재설정' : '비밀번호 찾기';

  return (
    <div className="flex min-h-full flex-col bg-[#faf6f2] text-[#4e3b3d]">
      <AuthHeader title={title} onBack={() => router.push('/login')} />
      <main className="flex flex-1 flex-col px-6 pt-8 pb-10">
        {step === 'account' ? (
          <>
            <h1 className="text-[26px] leading-9 font-bold">아이디와 이메일을 입력해 주세요</h1>
            <p className="mt-2 text-sm leading-[22px] text-[#8d7266]">
              둘 다 일치하는 계정이 있으면 인증번호를 메일로 보내 드립니다.
            </p>
            <div className="mt-8 flex flex-col gap-4">
              <TextField
                label="아이디"
                autoComplete="username"
                placeholder="영문, 숫자 4~20자"
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
              />
              <TextField
                label="이메일"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
          </>
        ) : null}
        {step === 'code' ? (
          <>
            <h1 className="text-[26px] leading-9 font-bold">메일로 온 인증번호 6자리</h1>
            <p className="mt-2 text-sm leading-[22px] text-[#8d7266]">{notice}</p>
            <div className="mt-8">
              <TextField
                label="인증번호"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
          </>
        ) : null}
        {step === 'password' ? (
          <>
            <h1 className="text-[26px] leading-9 font-bold">새 비밀번호를 정해 주세요</h1>
            <p className="mt-2 text-sm leading-[22px] text-[#8d7266]">
              8~64자로, 아이디와 다르게 입력해 주세요. 공백만으로는 설정할 수 없습니다.
            </p>
            <div className="mt-8 flex flex-col gap-4">
              <TextField
                label="새 비밀번호"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <TextField
                label="비밀번호 확인"
                type="password"
                autoComplete="new-password"
                value={passwordConfirm}
                onChange={(event) => setPasswordConfirm(event.target.value)}
              />
            </div>
          </>
        ) : null}
        {step === 'done' ? (
          <>
            <h1 className="text-[26px] leading-9 font-bold">비밀번호를 바꿨어요</h1>
            <p className="mt-2 text-sm leading-[22px] text-[#8d7266]">{notice}</p>
          </>
        ) : null}
        {error ? (
          <p role="alert" className="mt-4 text-sm leading-[22px] text-[#c4513a]">
            {error}
          </p>
        ) : null}
        <div className="mt-auto flex flex-col gap-3 pt-10">
          {step === 'account' ? (
            <PrimaryButton type="button" enabled={!pending} onClick={sendCode}>
              {pending ? '보내는 중' : '인증번호 받기'}
            </PrimaryButton>
          ) : null}
          {step === 'code' ? (
            <>
              <PrimaryButton type="button" enabled={!pending && code.length === 6} onClick={verify}>
                {pending ? '확인 중' : '인증번호 확인'}
              </PrimaryButton>
              <button
                type="button"
                disabled={pending}
                onClick={sendCode}
                className="h-11 text-sm font-medium text-[#4e3b3d]"
              >
                인증번호 다시 받기
              </button>
            </>
          ) : null}
          {step === 'password' ? (
            <PrimaryButton type="button" enabled={!pending} onClick={reset}>
              {pending ? '저장 중' : '비밀번호 변경'}
            </PrimaryButton>
          ) : null}
          {step === 'done' ? (
            <Link
              href="/login"
              className="flex h-[58px] items-center justify-center rounded-xl bg-[#4e3b3d] text-[15px] font-bold text-white"
            >
              로그인하기
            </Link>
          ) : null}
        </div>
      </main>
    </div>
  );
}
