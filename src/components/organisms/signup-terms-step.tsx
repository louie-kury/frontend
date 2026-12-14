'use client';

import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupAgreeAll, TermMark } from '@/components/atoms/signup-agree-all';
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
  const required = TERMS.filter((term) => term.required);
  const optional = TERMS.filter((term) => !term.required);
  const agreed = new Set(state.terms);
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[26px] leading-9 font-bold text-[#352c32]">
          반가워요!
          <br />
          약속부터 해요
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#8d7266]">
          서비스 이용에 필요한 약관을 확인하고 동의해 주세요.
        </p>
      </div>
      <fieldset
        className="overflow-hidden rounded-[24px] border border-[#eadfd9] bg-white"
        onChange={(event) => {
          const form = event.currentTarget.form;
          const master = form?.querySelector<HTMLInputElement>('input[data-agree-all]');
          if (!form || !master) return;
          const boxes = [...form.querySelectorAll<HTMLInputElement>('input[name="terms"]')];
          master.checked = boxes.length > 0 && boxes.every((box) => box.checked);
        }}
      >
        <SignupAgreeAll
          label="전체 동의"
          description="필수와 선택 약관을 한 번에 동의합니다"
          defaultChecked={TERMS.every((term) => agreed.has(term.id))}
        />
        <div className="flex flex-col px-4 py-2">
          {required.map((term) => (
            <TermRow
              key={term.id}
              id={term.id}
              title={term.title}
              required
              defaultChecked={agreed.has(term.id)}
            />
          ))}
        </div>
        <div className="mx-4 border-t border-[#f0e6e1]" />
        <div className="flex flex-col px-4 pt-2 pb-3">
          <p className="px-0.5 pt-2 text-xs font-bold text-[#8d7266]">선택 동의</p>
          {optional.map((term) => (
            <TermRow
              key={term.id}
              id={term.id}
              title={term.title}
              required={false}
              defaultChecked={agreed.has(term.id)}
            />
          ))}
        </div>
      </fieldset>
      {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
    </div>
  );
}

function TermRow({
  id,
  title,
  required,
  defaultChecked,
}: {
  id: string;
  title: string;
  required: boolean;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1.5">
      <input
        type="checkbox"
        name="terms"
        value={id}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <TermMark />
      <span className="min-w-0 flex-1 text-sm leading-5 text-[#352c32]">{title}</span>
      <span
        className={`shrink-0 text-xs font-bold ${required ? 'text-[#c4513a]' : 'text-[#8d7266]'}`}
      >
        {required ? '필수' : '선택'}
      </span>
    </label>
  );
}
