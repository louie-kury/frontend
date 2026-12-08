'use client';

import { startTransition, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { FieldLabel, PrimaryButton, TextField } from '@/components/auth/auth-ui';
import { loginWithCredentials } from '@/domains/auth/interface/actions';
import { consumeReturnPath } from '@/lib/returnToAction';

export function LoginForm() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const ready = userId.trim().length > 0 && password.length > 0;

  async function submitLogin() {
    setMessage('');
    const checked = await loginWithCredentials(userId, password);
    if (!checked.ok) {
      setMessage(checked.message);
      return;
    }
    const result = await signIn('credentials', {
      email: userId,
      password,
      redirect: false,
      callbackUrl: '/',
    });
    if (result?.error) {
      setMessage('로그인 세션을 만들지 못했습니다. 잠시 후 다시 시도해 주세요.');
      return;
    }
    const next = await consumeReturnPath();
    startTransition(() => {
      router.replace(next);
      router.refresh();
    });
  }

  return (
    <form
      className="mt-8 flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) {
          void submitLogin();
        }
      }}
    >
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
            {showPassword ? (
              <EyeOff className="size-6 text-[#4e3b3d]" aria-hidden />
            ) : (
              <Eye className="size-6 text-[#4e3b3d]" aria-hidden />
            )}
          </button>
        </span>
      </label>
      {message ? <p className="text-sm text-[#c4513a]">{message}</p> : null}
      <PrimaryButton type="submit" enabled={ready}>
        로그인
      </PrimaryButton>
    </form>
  );
}
