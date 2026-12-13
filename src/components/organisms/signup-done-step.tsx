import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';

export function SignupDoneStep({ state }: { state: SignupFormState }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
      <p className="text-sm font-bold text-[#c4513a]">회원가입이 완료되었습니다</p>
      <h1 className="text-[26px] leading-9 font-bold">
        {state.loginId} 계정으로
        <br />
        가입되었어요
      </h1>
      <SignupFieldMessage tone="muted">
        가입이 정상적으로 끝났습니다. 로그인한 뒤 상담을 시작해 주세요.
      </SignupFieldMessage>
    </div>
  );
}
