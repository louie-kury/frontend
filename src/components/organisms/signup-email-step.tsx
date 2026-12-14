'use client';

import { useState } from 'react';
import type { SignupFormState } from '@/domains/signup/domain/state';
import { AuthIcon } from '@/components/auth/auth-icon';
import { SignupCodeTimer, remainingEmailSeconds } from '@/components/atoms/signup-code-timer';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { SignupSubmitButton } from '@/components/atoms/signup-submit-button';
import { signupPrimaryClass, SignupTextInput } from '@/components/atoms/signup-text-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DOMAINS = ['gmail.com', 'naver.com', 'daum.net', '직접 입력'];

export function SignupEmailStep({ state }: { state: SignupFormState }) {
  return <EmailFields key={state.seq} state={state} />;
}

function EmailFields({ state }: { state: SignupFormState }) {
  const locked = state.emailLocked;
  const left = remainingEmailSeconds(state.emailSentAt);
  // 비제어 입력은 직접 입력을 여는 다시 그리기에서 이전 기본값으로 돌아간다.
  const [domain, setDomain] = useState(state.emailDomain);
  const [customDomain, setCustomDomain] = useState(state.emailDomainCustom);
  const customOpen = domain === '직접 입력';
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[26px] leading-9 font-bold">이메일</h1>
      <input type="hidden" name="emailDomain" value={domain} />
      <div className="flex h-14 items-center overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
        <input
          name="emailLocal"
          defaultValue={state.emailLocal}
          readOnly={locked}
          placeholder="이메일"
          aria-label="이메일 아이디"
          className="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none placeholder:text-[#8d7266] read-only:text-[#8d7266]"
        />
        <span className="text-sm text-[#8d7266]">@</span>
        {customOpen ? (
          <>
            <input
              name="emailDomainCustom"
              value={customDomain}
              readOnly={locked}
              placeholder="example.com"
              aria-label="이메일 도메인"
              onChange={(event) => setCustomDomain(event.target.value)}
              className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-[#8d7266] read-only:text-[#8d7266]"
            />
            <button
              type="button"
              aria-label="도메인 목록"
              disabled={locked}
              onClick={() => setDomain('')}
              className="mr-1 flex size-11 shrink-0 items-center justify-center disabled:opacity-40"
            >
              <AuthIcon name="chevron-down" width={24} height={24} alt="" />
            </button>
          </>
        ) : (
          <Select value={domain} onValueChange={setDomain} disabled={locked}>
            <SelectTrigger bare aria-label="이메일 도메인" className="w-[46%]">
              <SelectValue placeholder="도메인" />
            </SelectTrigger>
            <SelectContent>
              {DOMAINS.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <SignupSubmitButton
        intent="check-email"
        pendingLabel="인증번호 발송 중"
        className={signupPrimaryClass}
        disabled={locked}
      >
        인증번호 받기
      </SignupSubmitButton>
      {locked ? (
        <>
          <SignupCodeTimer sentAt={state.emailSentAt} />
          <SignupTextInput name="emailCode" inputMode="numeric" placeholder="인증번호" />
          <SignupSubmitButton
            intent="verify-email"
            className={signupPrimaryClass}
            disabled={left <= 0}
          >
            인증번호 확인
          </SignupSubmitButton>
          <SignupSubmitButton
            intent="reset-email"
            className="flex h-14 w-full items-center justify-center rounded-xl border border-[#e6d8d2] bg-white text-base font-bold"
          >
            다시 보내기
          </SignupSubmitButton>
        </>
      ) : null}
      {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
      {state.formError ? (
        <SignupFieldMessage tone="muted">{state.formError}</SignupFieldMessage>
      ) : null}
    </div>
  );
}
