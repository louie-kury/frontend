import type { SignupFormState } from '@/actions/signupForm';
import { SignupCheckBox } from '@/components/atoms/signup-checkbox';
import { SignupAddressFields } from '@/components/molecules/signup-address-fields';
import { SignupFieldBlock } from '@/components/molecules/signup-field-block';

export function SignupAddressStep({ state }: { state: SignupFormState }) {
  if (state.step === 'zip') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">우편번호</h1>
        <SignupAddressFields zip={state.zip} address={state.address} error={state.fieldError} />
      </div>
    );
  }
  if (state.step === 'street') {
    return (
      <SignupFieldBlock
        title="주소"
        name="address"
        value={state.address}
        placeholder="주소"
        error={state.fieldError}
      />
    );
  }
  if (state.step === 'detail') {
    return (
      <SignupFieldBlock
        title="상세주소"
        name="detail"
        value={state.detail}
        placeholder="상세주소"
        error={state.fieldError}
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[26px] leading-9 font-bold">프로필 공개</h1>
      <SignupCheckBox
        name="profilePublic"
        value="1"
        label="공개"
        defaultChecked={state.profilePublic}
      />
    </div>
  );
}
