import Link from '@/components/ui/app-link';
import type { SignupFormState } from '@/domains/signup/domain/state';
import { signupPrimaryClass } from '@/components/atoms/signup-text-input';
import { SignupSubmitButton } from '@/components/atoms/signup-submit-button';

const PET_STEPS = ['petName', 'petKind', 'petGender', 'petBody', 'petAge'];

export function SignupStepActions({
  state,
  onCancel,
}: {
  state: SignupFormState;
  onCancel?: () => void;
}) {
  if (state.step === 'done') {
    return (
      <div className="flex flex-col gap-2">
        <Link href="/login" className={signupPrimaryClass}>
          로그인하고 시작하기
        </Link>
        <Link
          href="/"
          className="flex h-[58px] w-full items-center justify-center rounded-xl border border-[#e6d8d2] text-[15px] font-bold"
        >
          홈으로
        </Link>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <SignupSubmitButton
        intent={state.step === 'petAge' ? 'finish' : 'next'}
        pendingLabel={state.step === 'loginId' ? '중복 확인 중' : '처리 중'}
        className={signupPrimaryClass}
      >
        {state.step === 'petAge'
          ? '등록하고 시작'
          : state.step === 'terms'
            ? '동의하고 진행'
            : '다음'}
      </SignupSubmitButton>
      {PET_STEPS.includes(state.step) ? (
        <SignupSubmitButton intent="skip-pet" className="h-11 text-[15px] font-bold">
          나중에 등록
        </SignupSubmitButton>
      ) : null}
      <button
        type="button"
        onClick={onCancel}
        className="flex h-11 w-full items-center justify-center text-[15px] font-bold text-[#8d7266]"
      >
        가입 취소
      </button>
    </div>
  );
}
