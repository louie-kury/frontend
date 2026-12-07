import type { InputHTMLAttributes } from 'react';

export const signupInputClass =
  'min-h-14 w-full rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-base text-[#4e3b3d] outline-none placeholder:text-[#8d7266] read-only:text-[#8d7266]';

export const signupPrimaryClass =
  'flex h-[58px] w-full items-center justify-center rounded-xl bg-[#4e3b3d] text-[15px] font-bold text-white disabled:bg-[#efe4dc] disabled:text-[#8d7266]';

export function SignupTextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={signupInputClass} />;
}
