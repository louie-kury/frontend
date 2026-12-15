'use client';

import { useSearchParams } from 'next/navigation';
import { Text } from '@/components/ui/type';

export function PetRegisteredToast() {
  const registered = useSearchParams().get('notice') === 'registered';
  if (!registered) return null;
  return (
    <Text
      role="status"
      aria-live="polite"
      className="consult-notice pointer-events-none absolute inset-x-6 bottom-28 z-40 rounded-2xl bg-[#4e3b3d] px-3.5 py-3.5 text-center"
      tone="white"
    >
      등록이 완료되었습니다.
    </Text>
  );
}
