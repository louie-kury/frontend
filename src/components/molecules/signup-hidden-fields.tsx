import type { SignupFormState } from '@/actions/signupForm';
import type { SignupStep } from '@/schema/signupSchema';

const TEXT_FIELDS: (keyof SignupFormState)[] = [
  'loginId',
  'password',
  'name',
  'nickname',
  'phoneNumber',
  'emailLocal',
  'emailDomain',
  'emailDomainCustom',
  'zip',
  'address',
  'detail',
  'petName',
  'species',
  'breed',
  'petGender',
  'neutered',
  'weight',
  'birthday',
  'age',
];

function visibleNames(step: SignupStep) {
  if (step === 'loginId') return ['loginId'];
  if (step === 'password') return ['password'];
  if (step === 'name') return ['name'];
  if (step === 'nickname') return ['nickname'];
  if (step === 'phone') return ['phoneNumber'];
  if (step === 'email') return ['emailLocal', 'emailDomain', 'emailDomainCustom'];
  if (step === 'zip') return ['zip', 'address'];
  if (step === 'street') return ['address'];
  if (step === 'detail') return ['detail'];
  if (step === 'petName') return ['petName'];
  if (step === 'petKind') return ['species', 'breed'];
  if (step === 'petGender') return ['petGender'];
  if (step === 'petBody') return ['neutered', 'weight'];
  if (step === 'petAge') return ['birthday', 'age'];
  return [];
}

export function SignupHiddenFields({ state }: { state: SignupFormState }) {
  const visible = new Set(visibleNames(state.step));
  return (
    <>
      {TEXT_FIELDS.filter((name) => !visible.has(name)).map((name) => (
        <input key={name} type="hidden" name={name} value={String(state[name] ?? '')} />
      ))}
      {state.step !== 'terms'
        ? state.terms.map((id) => <input key={id} type="hidden" name="terms" value={id} />)
        : null}
      {state.step !== 'privacy' ? (
        <input type="hidden" name="profilePublic" value={state.profilePublic ? '1' : ''} />
      ) : null}
      {state.step !== 'petAge' && state.birthdayUnknown ? (
        <input type="hidden" name="birthdayUnknown" value="1" />
      ) : null}
      {state.step !== 'petAge' && state.ageUnknown ? (
        <input type="hidden" name="ageUnknown" value="1" />
      ) : null}
      {state.step !== 'petAge' && state.primaryPet ? (
        <input type="hidden" name="primaryPet" value="1" />
      ) : null}
    </>
  );
}
