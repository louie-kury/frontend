'use client';

import { useEffect, useRef, useState } from 'react';

const AUTO_CLOSE_MS = 8000;
const EXIT_MS = 200;

type EmergencyNoticeProps = {
  onClose: () => void;
};

export function EmergencyNotice({ onClose }: EmergencyNoticeProps) {
  const [leaving, setLeaving] = useState(false);
  const onCloseRef = useRef(onClose);
  const closeRef = useRef<() => void>(() => {});

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    let closed = false;
    let exitTimer = 0;
    closeRef.current = () => {
      if (closed) {
        return;
      }
      closed = true;
      setLeaving(true);
      exitTimer = window.setTimeout(() => onCloseRef.current(), EXIT_MS);
    };
    const autoTimer = window.setTimeout(() => closeRef.current(), AUTO_CLOSE_MS);
    return () => {
      window.clearTimeout(autoTimer);
      window.clearTimeout(exitTimer);
    };
  }, []);

  return (
    <aside
      className={`absolute right-4 bottom-3 left-4 z-20 flex flex-col gap-0.5 rounded-[22px] border border-[#e5cec0] bg-[#fff1e5] pt-3 pr-3 pb-3.5 pl-4 shadow-[0_8px_12px_rgba(26,51,46,0.16)] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none ${leaving ? 'pointer-events-none translate-y-2 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <div className="flex items-center gap-2">
        <p className="min-w-0 flex-1 text-[13px] leading-5 font-bold tracking-[-0.065px] text-[#795143]">
          응급 상황이라면 병원으로 가주세요.
        </p>
        <button
          type="button"
          onClick={() => closeRef.current()}
          className="flex size-11 items-center justify-center rounded-xl bg-[#f0ded0] text-[11px] font-medium text-[#795143]"
        >
          닫기
        </button>
      </div>
      <p className="text-xs leading-[18px] tracking-[-0.06px] text-[#80685f]">
        호흡곤란이나 의식 저하가 있다면
        <br />
        온라인 상담보다 대면 진료가 먼저예요.
      </p>
    </aside>
  );
}
