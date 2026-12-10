'use client';

import { useEffect, useState } from 'react';
import {
  SESSION_REPLACED_MARK,
  SESSION_REPLACED_MESSAGE,
  SESSION_REPLACED_NOTICE,
} from '@/lib/gatewayAccess';

export function SessionReplacedNotice() {
  const [text, setText] = useState('');

  useEffect(() => {
    const notice = new URLSearchParams(window.location.search).get('notice');
    if (notice !== SESSION_REPLACED_NOTICE) {
      return;
    }
    window.sessionStorage.removeItem(SESSION_REPLACED_MARK);
    setText(SESSION_REPLACED_MESSAGE);
  }, []);

  if (!text) {
    return null;
  }
  return <p className="mt-4 rounded-xl bg-[#f8ece8] px-3.5 py-3 text-sm text-[#8a3d32]">{text}</p>;
}
