'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import {
  EmergencyMap,
  FullEmergencyMap,
  type MapPoint,
} from '@/components/molecules/emergency-map';
import { lookupConsultPlace } from '@/domains/consult/interface/actions';
import { primaryActionClass } from '@/components/ui/action-button';
import { Section } from '@/components/ui/section';
import { ScreenFooter, ScreenScroll } from '@/components/ui/screen';
import { Heading, Text } from '@/components/ui/type';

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
  const [origin, setOrigin] = useState<MapPoint | null>(
    lat === null || lng === null ? null : { lat, lng },
  );
  const [place, setPlace] = useState({ line, parcel });
  const [looking, setLooking] = useState(false);
  const [tracked, setTracked] = useState(`${lat},${lng}`);
  const request = useRef(0);
  const pointKey = `${lat},${lng}`;
  if (pointKey !== tracked) {
    setTracked(pointKey);
    setPin(lat === null || lng === null ? null : { lat, lng });
    setOrigin(lat === null || lng === null ? null : { lat, lng });
    setPlace({ line, parcel });
  }
  const ready = place.line !== '' && pin !== null && origin !== null;

  async function commitPin(next: MapPoint) {
    setPin(next);
    const id = request.current + 1;
    request.current = id;
    setLooking(true);
    const resolved = await lookupConsultPlace(next.lat, next.lng);
    if (request.current !== id) {
      return;
    }
    setPlace(
      resolved.line
        ? resolved
        : { line: `${next.lat.toFixed(5)}, ${next.lng.toFixed(5)}`, parcel: '' },
    );
    setLooking(false);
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
              onPinCommit={(next) => void commitPin(next)}
            />
          </div>
        ) : (
          <Section as="div" tone="card" className="p-4">
            <Text tone="danger">현재 위치를 찾지 못했어요. 주소 설정에서 다시 찾아 주세요.</Text>
          </Section>
        )}
        {ready ? (
          <Section as="div" tone="card" className="p-4">
            <Text weight="medium">{looking ? '주소를 확인하고 있어요' : place.line}</Text>
            {!looking && place.parcel ? (
              <Text tone="muted" className="mt-2">
                {place.parcel}
              </Text>
            ) : null}
          </Section>
        ) : null}
      </ScreenScroll>
      <ScreenFooter className="pt-3">
        {ready && pin ? (
          <>
            <input type="hidden" name="addressLine" value={place.line} />
            <ConsultSubmitButton
              intent="save-location"
              disabled={looking}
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
          onPinCommit={(next) => void commitPin(next)}
        />
      ) : null}
    </>
  );
}
