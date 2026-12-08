import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupAgreeAll } from '@/components/atoms/signup-agree-all';
import { SignupCheckBox } from '@/components/atoms/signup-checkbox';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';

const TERMS = [
  { id: 'age', required: true, title: '만 14세 이상입니다' },
  { id: 'service', required: true, title: '서비스 이용 약관' },
  { id: 'privacy', required: true, title: '개인정보 수집·이용' },
  { id: 'location', required: true, title: '위치기반서비스 이용약관' },
  { id: 'share', required: true, title: '상담 진행을 위한 개인정보 제공 동의' },
  { id: 'chat', required: true, title: '상담 채팅 수집·저장' },
  { id: 'marketing', required: false, title: '이벤트/혜택/마케팅 알림 동의' },
];

export function SignupTermsStep({ state }: { state: SignupFormState }) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[26px] leading-9 font-bold">
        반가워요!
        <br />
        약속부터 해요
      </h1>
      <SignupAgreeAll label="전체 동의" />
      {TERMS.map((term) => (
        <SignupCheckBox
          key={term.id}
          name="terms"
          value={term.id}
          label={`${term.required ? '필수' : '선택'} · ${term.title}`}
          defaultChecked={state.terms.includes(term.id)}
        />
      ))}
      {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
    </div>
  );
}
