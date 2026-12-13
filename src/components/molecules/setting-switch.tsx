'use client';

import { useState } from 'react';

export function SettingSwitch({ label, defaultOn = true }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => setOn((current) => !current)}
      className={`h-7 w-12 shrink-0 rounded-full p-1 ${on ? 'bg-[#4e3b3d]' : 'bg-[#e6d8d2]'}`}
    >
      <span
        className={`block size-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`}
      />
    </button>
  );
}
