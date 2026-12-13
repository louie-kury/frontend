import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupCheckBox } from '@/components/atoms/signup-checkbox';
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
