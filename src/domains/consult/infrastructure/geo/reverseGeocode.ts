export type ResolvedPlace = {
  line: string;
  parcel: string;
};

type NominatimAddress = Record<string, string | undefined>;

export function formatReverseAddress(
  address: NominatimAddress | undefined,
  displayName: string | undefined,
  lat: number,
  lng: number,
): ResolvedPlace {
  const city = first(address, ['city', 'state', 'province', 'region']);
  const district = first(address, ['borough', 'city_district', 'county', 'town']);
  const road = [first(address, ['road', 'pedestrian', 'footway']), address?.house_number]
    .filter(Boolean)
    .join(' ');
  const named = fromDisplayName(displayName);
  if (named) {
    return { line: named, parcel: '' };
  }
  const line = [city, district, road].filter(Boolean).join(' ');
  const parcel = [city, district, first(address, ['quarter', 'neighbourhood', 'suburb'])]
    .filter(Boolean)
    .join(' ');
  if (line) {
    return { line, parcel: parcel === line ? '' : parcel };
  }
  return { line: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, parcel: '' };
}

export async function reverseGeocode(lat: number, lng: number): Promise<ResolvedPlace> {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('lat', String(lat));
  url.searchParams.set('lon', String(lng));
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('accept-language', 'ko');
  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'louie-kury-frontend/1.0 (consult address)',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return formatReverseAddress(undefined, undefined, lat, lng);
    }
    const body = (await response.json()) as { address?: NominatimAddress; display_name?: string };
    return formatReverseAddress(body.address, body.display_name, lat, lng);
  } catch {
    return formatReverseAddress(undefined, undefined, lat, lng);
  }
}

function first(address: NominatimAddress | undefined, keys: string[]) {
  for (const key of keys) {
    const value = address?.[key]?.trim();
    if (value) {
      return value;
    }
  }
  return '';
}

function fromDisplayName(displayName: string | undefined) {
  if (!displayName) {
    return '';
  }
  const parts = displayName
    .split(',')
    .map((part) => part.trim())
    .filter(
      (part) =>
        part &&
        part !== '대한민국' &&
        part.toLowerCase() !== 'south korea' &&
        !/^\d{5}$/.test(part),
    );
  const specific = parts[0] ?? '';
  const placePart = /[시군구도로길동읍면리]$/.test(specific) || /^\d+$/.test(specific);
  return (placePart ? parts : parts.slice(1)).reverse().join(' ');
}
