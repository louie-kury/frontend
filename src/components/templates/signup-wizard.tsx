'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SignupFormState } from '@/domains/signup/domain/state';
import { signupFlow } from '@/domains/signup/domain/state';
import { authReturnPath } from '@/components/auth/auth-return';
import { AuthIcon } from '@/components/auth/auth-icon';
import { AuthHeader, StepProgress } from '@/components/auth/auth-ui';
import { SignupSubmitButton } from '@/components/atoms/signup-submit-button';
import { SignupLeaveConfirm } from '@/components/molecules/signup-leave-confirm';
import { SignupHiddenFields } from '@/components/molecules/signup-hidden-fields';
import { SignupStepActions } from '@/components/molecules/signup-step-actions';
import { SignupForm } from '@/components/organisms/signup-form';
import { SignupStepBody } from '@/components/organisms/signup-step-body';
import type { SignupStep } from '@/schema/signupSchema';

const STEP_LABEL: Record<SignupStep, string> = {
  terms: '약관',
  loginId: '아이디',
  password: '비밀번호',
  name: '이름',
  nickname: '닉네임',
  phone: '연락처',
  email: '이메일',
  zip: '주소',
  privacy: '공개 설정',
  petName: '이름',
  petKind: '종류',
  petGender: '성별',
  petBody: '건강',
  petAge: '나이',
  done: '완료',
};

function SignupBack({ canStepBack, onLeave }: { canStepBack: boolean; onLeave: () => void }) {
  if (canStepBack) {
    return (
      <SignupSubmitButton
        intent="back"
        ariaLabel="뒤로가기"
        pendingLabel="이동"
        className="flex size-11 shrink-0 items-center justify-center"
      >
        <AuthIcon name="chevron-left" width={24} height={24} alt="" />
      </SignupSubmitButton>
    );
  }
  return (
    <button
      type="button"
      aria-label="뒤로가기"
      onClick={onLeave}
      className="flex size-11 shrink-0 items-center justify-center"
    >
      <AuthIcon name="chevron-left" width={24} height={24} alt="" />
    </button>
  );
}

export function SignupWizard({ social }: { social: boolean }) {
  return (
    <SignupForm>
      {(state) => <SignupScreen state={{ ...state, social: state.social || social }} />}
    </SignupForm>
  );
}

function SignupScreen({ state }: { state: SignupFormState }) {
  const router = useRouter();
  const [leaveOpen, setLeaveOpen] = useState(false);
  const flow = signupFlow(state.social);
  const index = Math.max(flow.indexOf(state.step), 0);
  const finished = state.step === 'done';

  function requestLeave() {
    if (finished) {
      router.push(authReturnPath());
      return;
    }
    setLeaveOpen(true);
  }

  return (
    <div className="flex h-full min-h-0 flex-col text-[#4e3b3d]">
      <input type="hidden" name="social" value={state.social ? '1' : ''} />
      <input type="hidden" name="step" value={state.step} />
      <input type="hidden" name="emailProof" value={state.emailProof} />
      <input type="hidden" name="emailLocked" value={state.emailLocked ? '1' : ''} />
      <input type="hidden" name="emailSentAt" value={String(state.emailSentAt || '')} />
      <SignupHiddenFields state={state} />
      <AuthHeader
        title={finished ? '가입 완료' : '회원가입'}
        closeLabel={finished ? '닫기' : '가입 취소'}
        onClose={requestLeave}
        back={finished ? undefined : <SignupBack canStepBack={index > 0} onLeave={requestLeave} />}
      />
      <SignupLeaveConfirm
        open={leaveOpen}
        onStay={() => setLeaveOpen(false)}
        onLeave={() => router.push(authReturnPath())}
      />
      {state.step === 'done' ? null : (
        <div className="px-6 pt-3 pb-3">
          <StepProgress
            label={STEP_LABEL[state.step]}
            current={index + 1}
            total={flow.length - 1}
            continuous
          />
        </div>
      )}
      <div key={`${state.step}-${state.seq}`} className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
        <SignupStepBody state={state} />
      </div>
      <div className="shrink-0 px-6 py-4">
        <SignupStepActions state={state} onCancel={requestLeave} />
      </div>
    </div>
  );
}
