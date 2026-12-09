import type { SignupFormState } from '@/domains/signup/domain/state';
import { SignupCheckBox } from '@/components/atoms/signup-checkbox';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { SignupTextInput } from '@/components/atoms/signup-text-input';
import { SignupChoice } from '@/components/molecules/signup-choice';
import { SignupFieldBlock } from '@/components/molecules/signup-field-block';

export function SignupPetStep({ state }: { state: SignupFormState }) {
  if (state.step === 'petName') {
    return (
      <SignupFieldBlock
        title="반려동물 이름"
        name="petName"
        value={state.petName}
        placeholder="이름"
        error={state.fieldError}
      />
    );
  }
  if (state.step === 'petKind') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">종류</h1>
        <SignupChoice name="species" value={state.species} options={['강아지', '고양이', '기타']} />
        <SignupChoice
          name="breed"
          value={state.breed}
          options={['말티즈', '푸들', '코리안숏헤어']}
        />
        {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
      </div>
    );
  }
  if (state.step === 'petGender') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">성별</h1>
        <SignupChoice name="petGender" value={state.petGender} options={['여아', '남아', '모름']} />
        {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
      </div>
    );
  }
  if (state.step === 'petBody') {
    return (
      <div className="flex flex-col gap-3">
        <h1 className="text-[26px] leading-9 font-bold">건강</h1>
        <SignupChoice name="neutered" value={state.neutered} options={['진행', '미진행', '모름']} />
        <SignupTextInput name="weight" defaultValue={state.weight} placeholder="몸무게 kg" />
        {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[26px] leading-9 font-bold">나이</h1>
      <SignupTextInput name="birthday" defaultValue={state.birthday} placeholder="YYYY-MM-DD" />
      <SignupCheckBox
        name="birthdayUnknown"
        value="1"
        label="생일 모름"
        defaultChecked={state.birthdayUnknown}
      />
      <SignupTextInput name="age" defaultValue={state.age} placeholder="세" />
      <SignupCheckBox
        name="ageUnknown"
        value="1"
        label="나이 모름"
        defaultChecked={state.ageUnknown}
      />
      <SignupCheckBox
        name="primaryPet"
        value="1"
        label="대표 반려동물"
        defaultChecked={state.primaryPet}
      />
      {state.fieldError ? <SignupFieldMessage>{state.fieldError}</SignupFieldMessage> : null}
    </div>
  );
}
