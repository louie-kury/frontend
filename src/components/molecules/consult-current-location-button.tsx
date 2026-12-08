'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { Text } from '@/components/ui/type';
import { readDevicePosition, type DevicePosition } from '@/lib/devicePosition';

export function ConsultCurrentLocationButton() {
  const router = useRouter();
  const [status, setStatus] = useState<'' | 'searching' | DevicePosition['reason']>('');

  async function findHere() {
    setStatus('searching');
    const result = await readDevicePosition();
    if (!result.ok) {
      setStatus(result.reason);
      return;
    }
    const params = new URLSearchParams({
      lat: result.lat.toFixed(6),
      lng: result.lng.toFixed(6),
    });
    router.push(`/consult/address/location?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => void findHere()}
        disabled={status === 'searching'}
        className="flex items-center gap-2 rounded-[14px] bg-[#f0e5e1] p-3.5 text-left disabled:opacity-70"
      >
        <ConsultIcon name="icon-target.svg" alt="" />
        <Text as="span" size="body" weight="medium" tone="brand">
          {status === 'searching' ? '현재 위치를 찾고 있어요' : '현재 위치로 주소 찾기'}
        </Text>
      </button>
      {status && status !== 'searching' ? (
        <Text size="caption" tone="danger">
          {locationError(status)}
        </Text>
      ) : null}
    </div>
  );
}

function locationError(status: DevicePosition['reason']) {
  if (status === 'denied') {
    return '브라우저에서 위치 권한을 허용해 주세요.';
  }
  if (status === 'timeout') {
    return '위치를 받는 데 시간이 걸렸어요. 다시 찾아 주세요.';
  }
  if (status === 'unsupported') {
    return '이 브라우저에서는 현재 위치를 사용할 수 없어요.';
  }
  return '현재 위치를 받지 못했어요. 다시 찾아 주세요.';
}
