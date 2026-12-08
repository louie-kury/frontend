'use client';

import { useRef, useState } from 'react';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { PostcodeModal } from '@/components/molecules/postcode-modal';

export function ConsultAddressFinder() {
  const [open, setOpen] = useState(false);
  const lineRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <input ref={lineRef} type="hidden" name="foundAddress" defaultValue="" />
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-[14px] bg-white p-3 text-left"
      >
        <ConsultIcon name="icon-search.svg" alt="" />
        <span className="min-w-0 flex-1 text-xs leading-[18px] text-[#796a70]">
          도로명, 건물명 또는 지번으로 찾기
        </span>
      </button>
      <button
        ref={submitRef}
        type="submit"
        name="intent"
        value="save-found-address"
        className="hidden"
        tabIndex={-1}
      />
      {open ? (
        <PostcodeModal
          onClose={() => setOpen(false)}
          onSelect={(selected) => {
            const line = selected.address.trim();
            if (!line || !lineRef.current) {
              setOpen(false);
              return;
            }
            lineRef.current.value = line;
            setOpen(false);
            submitRef.current?.click();
          }}
        />
      ) : null}
    </>
  );
}
