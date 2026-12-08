import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { TextField } from '@/components/auth/auth-ui';
import { SignupFieldBlock } from '@/components/molecules/signup-field-block';
import { SignupPasswordField } from '@/components/molecules/signup-password-field';

export function SignupAccountStep({ state }: { state: SignupFormState }) {
  if (state.step === 'loginId') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">아이디</h1>
        <TextField name="loginId" defaultValue={state.loginId} placeholder="아이디" />
        {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
      </div>
    );
  }
  if (state.step === 'password') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">새 비밀번호</h1>
        <SignupPasswordField defaultValue={state.password} error={state.fieldError} />
      </div>
    );
  }
  if (state.step === 'name') {
    return (
      <SignupFieldBlock
        title="성명"
        name="name"
        value={state.name}
        placeholder="성명"
        error={state.fieldError}
      />
    );
  }
  if (state.step === 'nickname') {
    return (
      <SignupFieldBlock
        title="닉네임"
        name="nickname"
        value={state.nickname}
        placeholder="닉네임"
        error={state.fieldError}
      />
    );
  }
  return (
    <SignupFieldBlock
      title="연락처"
      name="phoneNumber"
      value={state.phoneNumber}
      placeholder="01012345678"
      error={state.fieldError}
    />
  );
}
