'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bookmark } from 'lucide-react';
import { toggleHospitalBookmark } from '@/domains/find/interface/bookmarkActions';

export function HospitalBookmarkButton({
  hospitalId,
  saved,
  onChange,
}: {
  hospitalId: string;
  saved: boolean;
  onChange?: (saved: boolean) => void;
}) {
  const router = useRouter();
  const [on, setOn] = useState(saved);
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState('');

  function toggle() {
    const previous = on;
    setOn(!on);
    setNotice('');
    startTransition(async () => {
      const result = await toggleHospitalBookmark(hospitalId);
      if (!result.ok) {
        setOn(previous);
        setNotice(result.message);
        if (result.login) router.push('/login');
        return;
      }
      setOn(result.saved);
      onChange?.(result.saved);
    });
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? '북마크 해제' : '병원 북마크'}
      title={notice || (on ? '북마크 해제' : '병원 북마크')}
      disabled={pending}
      onClick={toggle}
      className="flex size-11 shrink-0 items-center justify-center rounded-full text-[#77565e] disabled:opacity-60"
    >
      <Bookmark size={22} className={on ? 'fill-current' : ''} />
    </button>
  );
}
