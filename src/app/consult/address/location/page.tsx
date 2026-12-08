import Link from 'next/link';
import { Suspense } from 'react';
import { saveConsultLocation } from '@/domains/consult/interface/actions';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultLocationBody } from '@/components/organisms/consult-location-body';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';
import { reverseGeocode } from '@/domains/consult/infrastructure/geo/reverseGeocode';

export default function ConsultLocationPage({
  searchParams,
}: {
  searchParams: Promise<{ lat?: string; lng?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <ConsultLocationLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ConsultLocationLoader({
  searchParams,
}: {
  searchParams: Promise<{ lat?: string; lng?: string }>;
}) {
  const query = await searchParams;
  const point = readPoint(query.lat, query.lng);
  const place = point ? await reverseGeocode(point.lat, point.lng) : { line: '', parcel: '' };

  return (
    <ScreenForm action={saveConsultLocation} className="relative">
      <ConsultScreen
        title="주소 설정"
        back={
          <Link
            href="/consult/address"
            aria-label="뒤로가기"
            className="flex size-11 items-center justify-center"
          >
            <ConsultIcon name="icon-chevron-left.svg" />
          </Link>
        }
      >
        <ConsultLocationBody
          line={place.line}
          parcel={place.parcel}
          lat={point?.lat ?? null}
          lng={point?.lng ?? null}
        />
      </ConsultScreen>
    </ScreenForm>
  );
}

function readPoint(latText: string | undefined, lngText: string | undefined) {
  const lat = Number(latText);
  const lng = Number(lngText);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }
  return { lat, lng };
}
