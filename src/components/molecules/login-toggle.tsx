'use client';

import { useState } from 'react';

export function LoginToggle({ name, defaultOn = false }: { name: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => setOn((current) => !current)}
      className={`rounded-full px-3 py-1.5 text-xs font-bold ${on ? 'bg-[#4e3b3d] text-white' : 'bg-[#efe4dc] text-[#4e3b3d]'}`}
    >
      {on ? '연동됨' : '연동하기'}
    </button>
  );
}
