import type { SignupFormState } from '@/actions/signupForm';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { SignupAccountStep } from '@/components/organisms/signup-account-step';
import { SignupAddressStep } from '@/components/organisms/signup-address-step';
import { SignupDoneStep } from '@/components/organisms/signup-done-step';
import { SignupEmailStep } from '@/components/organisms/signup-email-step';
import { SignupPetStep } from '@/components/organisms/signup-pet-step';
import { SignupTermsStep } from '@/components/organisms/signup-terms-step';

const ACCOUNT_STEPS = ['loginId', 'password', 'name', 'nickname', 'phone'];
const ADDRESS_STEPS = ['zip', 'street', 'detail', 'privacy'];
const PET_STEPS = ['petName', 'petKind', 'petGender', 'petBody', 'petAge'];

export function SignupStepBody({ state }: { state: SignupFormState }) {
  return (
    <>
      {state.step === 'terms' ? <SignupTermsStep state={state} /> : null}
      {ACCOUNT_STEPS.includes(state.step) ? <SignupAccountStep state={state} /> : null}
      {state.step === 'email' ? <SignupEmailStep state={state} /> : null}
      {ADDRESS_STEPS.includes(state.step) ? <SignupAddressStep state={state} /> : null}
      {PET_STEPS.includes(state.step) ? <SignupPetStep state={state} /> : null}
      {state.step === 'done' ? <SignupDoneStep state={state} /> : null}
      {state.formError && state.step !== 'email' ? (
        <SignupFieldMessage>{state.formError}</SignupFieldMessage>
      ) : null}
    </>
  );
}
