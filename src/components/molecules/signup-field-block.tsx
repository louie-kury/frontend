import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { SignupTextInput } from '@/components/atoms/signup-text-input';

export function SignupFieldBlock({
  title,
  name,
  value,
  placeholder,
  error,
}: {
  title: string;
  name: string;
  value: string;
  placeholder: string;
  error: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-[26px] leading-9 font-bold">{title}</h1>
      <SignupTextInput name={name} defaultValue={value} placeholder={placeholder} />
      {error ? <SignupFieldMessage>{error}</SignupFieldMessage> : null}
    </div>
  );
}
