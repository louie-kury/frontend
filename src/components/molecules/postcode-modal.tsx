'use client';

import { useEffect, useRef } from 'react';

const SCRIPT_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';

type DaumPostcodeData = {
  zonecode: string;
  roadAddress: string;
  jibunAddress: string;
  userSelectedType: 'R' | 'J';
  buildingName: string;
};

type DaumPostcode = {
  embed: (element: HTMLElement) => void;
};

declare global {
  interface Window {
    daum?: {
      Postcode: new (options: {
        oncomplete: (data: DaumPostcodeData) => void;
        width?: string;
        height?: string;
        theme?: Record<string, string>;
      }) => DaumPostcode;
    };
  }
}

export type SelectedAddress = {
  zip: string;
  address: string;
};

function loadDaumPostcode() {
  const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
  if (existing && window.daum?.Postcode) {
    return Promise.resolve();
  }
  return new Promise<void>((resolve, reject) => {
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('postcode script failed')), {
        once: true,
      });
      return;
    }
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('postcode script failed'));
    document.body.appendChild(script);
  });
}

export function PostcodeModal({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (address: SelectedAddress) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    loadDaumPostcode()
      .then(() => {
        if (cancelled || !frameRef.current || !window.daum?.Postcode) {
          return;
        }
        frameRef.current.replaceChildren();
        new window.daum.Postcode({
          width: '100%',
          height: '100%',
          theme: {
            bgColor: '#FAF6F2',
            searchBgColor: '#FFFFFF',
            contentBgColor: '#FFFFFF',
            pageBgColor: '#FAF6F2',
            textColor: '#4E3B3D',
            queryTextColor: '#4E3B3D',
            postcodeTextColor: '#4E3B3D',
            emphTextColor: '#C4513A',
            outlineColor: '#E6D8D2',
          },
          oncomplete(data) {
            const line = data.userSelectedType === 'R' ? data.roadAddress : data.jibunAddress;
            const building =
              data.userSelectedType === 'R' && data.buildingName ? ` (${data.buildingName})` : '';
            onSelectRef.current({ zip: data.zonecode, address: `${line}${building}` });
          },
        }).embed(frameRef.current);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#faf6f2]">
      <header className="flex h-14 shrink-0 items-center px-4">
        <button
          type="button"
          onClick={onClose}
          className="h-11 px-2 text-sm font-medium text-[#4e3b3d]"
        >
          닫기
        </button>
        <p className="flex-1 text-center text-sm font-medium">주소 찾기</p>
        <span className="w-11" />
      </header>
      <div ref={frameRef} className="min-h-0 flex-1" />
    </div>
  );
}
