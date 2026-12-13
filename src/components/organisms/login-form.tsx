'use client';

import { useActionState, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useFormStatus } from 'react-dom';
import { FieldLabel, PrimaryButton, TextField } from '@/components/auth/auth-ui';
import { submitLogin, type LoginFormState } from '@/domains/auth/interface/actions';
import { consumeReturnPath } from '@/lib/returnToAction';

const initialLoginState: LoginFormState = { fieldError: '', accepted: false };

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction] = useActionState(loginFromForm, initialLoginState);

  async function loginFromForm(current: LoginFormState, formData: FormData) {
    const callbackUrl = new URLSearchParams(window.location.search).get('callbackUrl');
    const checked = await submitLogin(current, formData);
    if (!checked.accepted) {
      return checked;
    }
    const userId = formData.get('username');
    const password = formData.get('password');
    const result = await signIn('credentials', {
      email: typeof userId === 'string' ? userId : '',
      password: typeof password === 'string' ? password : '',
      redirect: false,
      callbackUrl: '/',
    });
    if (result?.error) {
      return {
        fieldError:
          result.error === 'CREDENTIALS_LOGIN_FAILED'
            ? '아이디·비밀번호를 확인해 주세요. 계속 실패하면 잠시 후 다시 시도해 주세요.'
            : '로그인 세션을 만들지 못했습니다. 잠시 후 다시 시도해 주세요.',
        accepted: false,
      };
    }
    const next = await consumeReturnPath(callbackUrl);
    router.replace(next);
    router.refresh();
    return { fieldError: '', accepted: true };
  }

  return (
    <form action={formAction} noValidate className="mt-8 flex flex-col gap-4">
      <TextField
        label="아이디"
        name="username"
        autoComplete="username"
        placeholder="아이디를 입력해주세요"
      />
      <label className="flex flex-col gap-2">
        <FieldLabel>비밀번호</FieldLabel>
        <span className="flex min-h-14 items-center rounded-xl border border-[#e6d8d2] bg-white pr-1.5 pl-3.5 focus-within:border-[#4e3b3d]">
          <input
            name="password"
            autoComplete="current-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="비밀번호를 입력해 주세요"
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
      {state.fieldError ? <p className="text-sm text-[#c4513a]">{state.fieldError}</p> : null}
      <LoginSubmitButton />
    </form>
  );
}

function LoginSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <PrimaryButton type="submit" enabled={!pending}>
      {pending ? '로그인 중' : '로그인'}
    </PrimaryButton>
  );
}
