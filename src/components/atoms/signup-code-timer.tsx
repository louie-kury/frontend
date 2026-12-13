'use client';

import { useEffect, useState } from 'react';

const EMAIL_CODE_MS = 180_000;

export function remainingEmailSeconds(sentAt: number, now = Date.now()) {
  if (!sentAt) {
    return 0;
  }
  return Math.max(0, Math.ceil((sentAt + EMAIL_CODE_MS - now) / 1000));
}

export function SignupCodeTimer({ sentAt }: { sentAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = remainingEmailSeconds(sentAt, now);
  const label =
    left > 0
      ? `인증번호 남은 시간 ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
      : '인증 시간이 지났습니다. 다시 보내면 이메일 확인부터 다시 합니다.';
  return <p className="text-sm font-bold text-[#4e3b3d]">{label}</p>;
}
