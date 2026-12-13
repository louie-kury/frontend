import { EmergencyMap, type MapPoint } from '@/components/molecules/emergency-map';
import { Text } from '@/components/ui/type';
import type { EmergencyCenter } from '@/domains/consult/domain/emergencyCenter';
import type { DevicePositionReason } from '@/lib/devicePosition';

type LocationState = '' | 'searching' | DevicePositionReason | 'found';
type ShareState = '' | 'sending' | 'sent' | 'blocked';

export function ConsultEmergencyPanel({
  center,
  userPoint,
  locationState,
  distanceLabel,
  shareState,
  onOpenMap,
  onLocate,
}: {
  center: EmergencyCenter;
  userPoint: MapPoint | null;
  locationState: LocationState;
  distanceLabel: string;
  shareState: ShareState;
  onOpenMap: () => void;
  onLocate: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 px-5 pt-2 pb-2">
      <EmergencyMap
        lat={center.lat}
        lng={center.lng}
        name={center.name}
        user={userPoint}
        onOpen={onOpenMap}
      />
      <div className="shrink-0">
        <Text size="caption" weight="bold" tone="danger">
          {center.joined ? '플랫폼 응급센터' : '가장 가까운 응급센터'}
        </Text>
        <Text size="body" weight="bold">
          {center.name}
        </Text>
        <Text size="caption" tone="muted">
          {center.line} · {center.phone}
        </Text>
        <Text size="caption" tone="danger">
          {locationMessage(locationState, distanceLabel)}
        </Text>
        {locationState === 'searching' || locationState === 'found' ? null : (
          <button
            type="button"
            onClick={onLocate}
            className="mt-1 text-xs leading-[18px] font-bold text-[#77565e]"
          >
            내 위치 다시 찾기
          </button>
        )}
        {shareState === 'sent' ? (
          <Text size="caption" tone="success">
            {center.name}에 현재 위치를 전달했어요.
          </Text>
        ) : null}
        {shareState === 'blocked' ? (
          <Text size="caption" tone="danger">
            플랫폼에 가입된 응급센터만 현재 위치를 받을 수 있어요.
          </Text>
        ) : null}
      </div>
    </div>
  );
}

function locationMessage(state: LocationState, distance: string) {
  if (state === 'searching') {
    return '현재 위치를 찾고 있어요.';
  }
  if (state === 'found' && distance) {
    return `현재 위치에서 ${distance}`;
  }
  if (state === 'denied') {
    return '브라우저에서 위치 권한을 허용해 주세요.';
  }
  if (state === 'timeout') {
    return '위치를 받는 데 시간이 걸렸어요. 다시 찾아 주세요.';
  }
  if (state === 'unsupported') {
    return '이 브라우저에서는 현재 위치를 사용할 수 없어요.';
  }
  if (state === 'unavailable') {
    return '현재 위치를 받지 못했어요. 다시 찾아 주세요.';
  }
  return '설정한 주소에서 가장 가까워요.';
}
