'use client';

import { useRef, useState } from 'react';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { SignupSubmitButton } from '@/components/atoms/signup-submit-button';
import { signupInputClass } from '@/components/atoms/signup-text-input';
import { PostcodeModal } from '@/components/molecules/postcode-modal';

export function SignupAddressFields({
  zip,
  address,
  detail,
  error,
}: {
  zip: string;
  address: string;
  detail: string;
  error: string;
}) {
  const [open, setOpen] = useState(false);
  const zipRef = useRef<HTMLInputElement>(null);
  const streetRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2.5">
        <input
          ref={zipRef}
          name="zip"
          defaultValue={zip}
          readOnly
          placeholder="우편번호"
          onClick={() => setOpen(true)}
          className="min-h-14 min-w-0 flex-1 rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-base outline-none"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="h-14 w-[110px] rounded-xl border border-[#e6d8d2] bg-white text-[15px] font-bold"
        >
          주소찾기
        </button>
      </div>
      <input
        ref={streetRef}
        name="address"
        defaultValue={address}
        readOnly
        placeholder="주소"
        onClick={() => setOpen(true)}
        className={signupInputClass}
      />
      <input
        name="detail"
        defaultValue={detail}
        placeholder="상세주소"
        className={signupInputClass}
      />
      <SignupSubmitButton
        ref={submitRef}
        intent="set-address"
        pendingLabel="주소 저장"
        className="hidden"
      >
        주소 저장
      </SignupSubmitButton>
      {error ? <SignupFieldMessage>{error}</SignupFieldMessage> : null}
      {open ? (
        <PostcodeModal
          onClose={() => setOpen(false)}
          onSelect={(selected) => {
            if (zipRef.current) {
              zipRef.current.value = selected.zip;
            }
            if (streetRef.current) {
              streetRef.current.value = selected.address;
            }
            setOpen(false);
            submitRef.current?.click();
          }}
        />
      ) : null}
    </div>
  );
}
