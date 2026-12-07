'use client';

import { useState } from 'react';
import { SignupFieldMessage } from '@/components/atoms/signup-field-message';
import { PostcodeModal } from '@/components/molecules/postcode-modal';

export function SignupAddressFields({
  zip,
  address,
  error,
}: {
  zip: string;
  address: string;
  error: string;
}) {
  const [zipCode, setZipCode] = useState(zip);
  const [street, setStreet] = useState(address);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2.5">
        <input
          name="zip"
          value={zipCode}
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
      <input type="hidden" name="address" value={street} />
      {error ? <SignupFieldMessage>{error}</SignupFieldMessage> : null}
      {open ? (
        <PostcodeModal
          onClose={() => setOpen(false)}
          onSelect={(selected) => {
            setZipCode(selected.zip);
            setStreet(selected.address);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
