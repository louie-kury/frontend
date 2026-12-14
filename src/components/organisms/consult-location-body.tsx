'use client';

import { useActionState, useState } from 'react';
import Link from '@/components/ui/app-link';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import {
  EmergencyMap,
  FullEmergencyMap,
  type MapPoint,
} from '@/components/molecules/emergency-map';
import { previewConsultLocation } from '@/domains/consult/interface/actions';
import type { ConsultLocationStatus } from '@/domains/consult/domain/model';
import { primaryActionClass } from '@/components/ui/action-button';
import { Section } from '@/components/ui/section';
import { ScreenFooter, ScreenScroll } from '@/components/ui/screen';
import { Heading, Text } from '@/components/ui/type';

const initialPreview = { fieldError: '', locationStatus: '' as ConsultLocationStatus };

export function ConsultLocationBody({
  line,
  parcel,
  lat,
  lng,
}: {
  line: string;
  parcel: string;
  lat: number | null;
  lng: number | null;
}) {
  const [mapOpen, setMapOpen] = useState(false);
  const [pin, setPin] = useState<MapPoint | null>(
    lat === null || lng === null ? null : { lat, lng },
  );
  const [tracked, setTracked] = useState(`${lat},${lng}`);
  const [preview, movePin, moving] = useActionState(previewConsultLocation, initialPreview);
  const pointKey = `${lat},${lng}`;
  if (pointKey !== tracked) {
    setTracked(pointKey);
    setPin(lat === null || lng === null ? null : { lat, lng });
  }
  const origin = lat === null || lng === null ? null : { lat, lng };
  const ready = line !== '' && pin !== null && origin !== null;

  function commitPin(next: MapPoint) {
    setPin(next);
    const data = new FormData();
    data.set('lat', String(next.lat));
    data.set('lng', String(next.lng));
    movePin(data);
  }

  return (
    <>
      <ScreenScroll className="gap-4 px-5 py-4">
        <Heading>현재 위치를 확인해주세요</Heading>
        {ready && pin && origin ? (
          <div className="relative h-[326px] overflow-hidden rounded-[20px]">
            <EmergencyMap
              lat={pin.lat}
              lng={pin.lng}
              center={origin}
              name="현재 위치"
              user={null}
              onOpen={() => setMapOpen(true)}
              onPinMove={setPin}
              onPinCommit={commitPin}
            />
          </div>
        ) : (
          <Section as="div" tone="card" className="p-4">
            <Text tone="danger">현재 위치를 찾지 못했어요. 주소 설정에서 다시 찾아 주세요.</Text>
          </Section>
        )}
        {ready ? (
          <Section as="div" tone="card" className="p-4">
            <Text weight="medium">{moving ? '주소를 확인하고 있어요' : line}</Text>
            {!moving && parcel ? (
              <Text tone="muted" className="mt-2">
                {parcel}
              </Text>
            ) : null}
            {preview.fieldError ? (
              <Text tone="danger" className="mt-2">
                {preview.fieldError}
              </Text>
            ) : null}
          </Section>
        ) : null}
      </ScreenScroll>
      <ScreenFooter className="pt-3">
        {ready && pin ? (
          <>
            <input type="hidden" name="addressLine" value={line} />
            <input type="hidden" name="lat" value={pin ? String(pin.lat) : ''} />
            <input type="hidden" name="lng" value={pin ? String(pin.lng) : ''} />
            <ConsultSubmitButton
              intent="save-location"
              disabled={moving}
              className={primaryActionClass}
            >
              이 위치로 주소 등록
            </ConsultSubmitButton>
          </>
        ) : (
          <Link href="/consult/address" className={primaryActionClass}>
            주소 설정으로 돌아가기
          </Link>
        )}
      </ScreenFooter>
      {mapOpen && ready && pin && origin ? (
        <FullEmergencyMap
          lat={pin.lat}
          lng={pin.lng}
          center={origin}
          name="현재 위치"
          user={null}
          onClose={() => setMapOpen(false)}
          onPinMove={setPin}
          onPinCommit={commitPin}
        />
      ) : null}
    </>
  );
}
