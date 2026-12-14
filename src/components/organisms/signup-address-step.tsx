import type { SignupFormState } from '@/domains/signup/domain/state';
import { TermMark } from '@/components/atoms/signup-agree-all';
import { SignupAddressFields } from '@/components/molecules/signup-address-fields';

export function SignupAddressStep({ state }: { state: SignupFormState }) {
  if (state.step === 'zip') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">주소</h1>
        <SignupAddressFields
          zip={state.zip}
          address={state.address}
          detail={state.detail}
          error={state.fieldError}
        />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 id="profile-public-title" className="text-[26px] leading-9 font-bold text-[#352c32]">
          프로필 공개
        </h1>
        <p className="mt-2 text-sm leading-6 text-[#8d7266]">
          커뮤니티에서 이름과 내가 쓴 글을 보여줄지 선택해 주세요.
        </p>
      </div>
      <fieldset
        aria-labelledby="profile-public-title"
        className="overflow-hidden rounded-[24px] border border-[#eadfd9] bg-white"
      >
        <PrivacyChoice
          value="1"
          title="공개"
          body="다른 사용자가 이름과 내가 쓴 글을 볼 수 있어요."
          defaultChecked={state.profilePublic}
        />
        <div className="mx-4 border-t border-[#f0e6e1]" />
        <PrivacyChoice
          value="0"
          title="비공개"
          body="다른 사용자에게 이름과 내가 쓴 글이 보이지 않아요."
          defaultChecked={!state.profilePublic}
        />
      </fieldset>
    </div>
  );
}

function PrivacyChoice({
  value,
  title,
  body,
  defaultChecked,
}: {
  value: '1' | '0';
  title: string;
  body: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 px-4 py-4">
      <input
        type="radio"
        name="profilePublic"
        value={value}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <TermMark />
      <span className="min-w-0 flex-1 pt-0.5">
        <span className="block text-sm font-bold text-[#352c32]">{title}</span>
        <span className="mt-0.5 block text-xs leading-[18px] text-[#8d7266]">{body}</span>
      </span>
    </label>
  );
}
