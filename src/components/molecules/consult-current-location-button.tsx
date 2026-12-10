'use client';

import { useActionState, useTransition } from 'react';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { Text } from '@/components/ui/type';
import { previewConsultLocation } from '@/domains/consult/interface/actions';
import type { ConsultLocationStatus } from '@/domains/consult/domain/model';
import { readDevicePosition, type DevicePositionReason } from '@/lib/devicePosition';

const initialPreview = { fieldError: '', locationStatus: '' as ConsultLocationStatus };

export function ConsultCurrentLocationButton() {
  const [state, submit, isPending] = useActionState(previewConsultLocation, initialPreview);
  const [locating, startLocate] = useTransition();
  const busy = locating || isPending;
  const failure = locationFailure(state.locationStatus);

  function findHere() {
    startLocate(async () => {
      const result = await readDevicePosition();
      const data = new FormData();
      if (!result.ok) {
        data.set('intent', 'locate-failed');
        data.set('reason', result.reason);
      } else {
        data.set('lat', String(result.lat));
        data.set('lng', String(result.lng));
      }
      submit(data);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={findHere}
        disabled={busy}
        className="flex items-center gap-2 rounded-[14px] bg-[#f0e5e1] p-3.5 text-left disabled:opacity-70"
      >
        <ConsultIcon name="icon-target.svg" alt="" />
        <Text as="span" size="body" weight="medium" tone="brand">
          {busy ? '현재 위치를 찾고 있어요' : '현재 위치로 주소 찾기'}
        </Text>
      </button>
      {failure ? (
        <Text size="caption" tone="danger">
          {failure}
        </Text>
      ) : null}
    </div>
  );
}

function locationFailure(status: ConsultLocationStatus) {
  const reason: Record<DevicePositionReason, string> = {
    denied: '브라우저에서 위치 권한을 허용해 주세요.',
    timeout: '위치를 받는 데 시간이 걸렸어요. 다시 찾아 주세요.',
    unsupported: '이 브라우저에서는 현재 위치를 사용할 수 없어요.',
    unavailable: '현재 위치를 받지 못했어요. 다시 찾아 주세요.',
  };
  if (
    status === 'denied' ||
    status === 'timeout' ||
    status === 'unsupported' ||
    status === 'unavailable'
  ) {
    return reason[status];
  }
  return '';
}
