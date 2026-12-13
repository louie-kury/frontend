'use client';

import { useState } from 'react';
import { AuthIcon } from '@/components/auth/auth-icon';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { passwordChecks } from '@/schema/signupSchema';

export function SignupPasswordField({
  defaultValue,
  error,
}: {
  defaultValue: string;
  error: string;
}) {
  const [password, setPassword] = useState(defaultValue);
  const [visible, setVisible] = useState(false);
  const checks = passwordChecks(password);
  const ready = checks.combination && checks.allowed && checks.noSpace && checks.noRun;
  const border = !checks.started
    ? 'border-[#e6d8d2]'
    : ready
      ? 'border-[#4e3b3d]'
      : 'border-[#c4513a]';
  return (
    <div className="flex flex-col gap-3">
      <span
        className={`flex min-h-14 items-center rounded-xl border bg-white pr-1.5 pl-3.5 ${border}`}
      >
        <input
          name="password"
          type={visible ? 'text' : 'password'}
          defaultValue={defaultValue}
          autoComplete="new-password"
          placeholder="비밀번호"
          aria-describedby="password-rules"
          onChange={(event) => setPassword(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#8d7266]"
        />
        <button
          type="button"
          aria-label={visible ? '비밀번호 숨기기' : '비밀번호 표시'}
          className="flex size-11 items-center justify-center"
          onClick={() => setVisible((value) => !value)}
        >
          <AuthIcon name="eye-off" width={24} height={24} alt="" />
        </button>
      </span>
      <div
        id="password-rules"
        className="flex flex-col gap-1.5 rounded-xl bg-[#f7e7db] p-4 text-xs leading-[18px]"
      >
        <p className="text-[#4e3b3d]">{ready ? '기준을 모두 충족했어요' : '입력 기준'}</p>
        <PasswordRule met={checks.combination} started={checks.started}>
          15자리 이상 64자리 이하, 영문·숫자·특수문자 중 2가지
        </PasswordRule>
        <PasswordRule met={checks.allowed} started={checks.started}>
          허용 특수문자 ! @ # $ % ^ & *
        </PasswordRule>
        <PasswordRule met={checks.noSpace} started={checks.started}>
          공백 없음
        </PasswordRule>
        <PasswordRule met={checks.noRun} started={checks.started}>
          3자 이상 연속·중복 없음
        </PasswordRule>
      </div>
      {error ? <SignupFieldMessage>{error}</SignupFieldMessage> : null}
    </div>
  );
}

function PasswordRule({
  met,
  started,
  children,
}: {
  met: boolean;
  started: boolean;
  children: string;
}) {
  const tone = !started
    ? 'text-[#8d7266]'
    : met
      ? 'font-medium text-[#4e3b3d]'
      : 'font-medium text-[#c4513a]';
  return (
    <p className={`flex items-start gap-1.5 ${tone}`}>
      <span aria-hidden className="w-3 shrink-0">
        {started && met ? '✓' : '·'}
      </span>
      <span>
        {children}
        <span className="sr-only">{started ? (met ? ' 충족' : ' 미충족') : ' 입력 전'}</span>
      </span>
    </p>
  );
}
