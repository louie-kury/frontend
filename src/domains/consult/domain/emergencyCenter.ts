export type EmergencyCenter = {
  id: string;
  name: string;
  line: string;
  phone: string;
  region: string;
  lat: number;
  lng: number;
  joined: boolean;
};

export const emergencyCenters: EmergencyCenter[] = [
  {
    id: 'busan',
    name: '온동물 응급센터',
    line: '부산 동구 초량중로 30',
    phone: '051-000-1191',
    region: '부산',
    lat: 35.1156,
    lng: 129.0422,
    joined: true,
  },
  {
    id: 'seoul',
    name: '한강 동물 응급센터',
    line: '서울 용산구 한강대로 100',
    phone: '02-000-1191',
    region: '서울',
    lat: 37.5299,
    lng: 126.9647,
    joined: false,
  },
  {
    id: 'daegu',
    name: '수성 동물 응급센터',
    line: '대구 수성구 달구벌대로 200',
    phone: '053-000-1191',
    region: '대구',
    lat: 35.8584,
    lng: 128.6306,
    joined: false,
  },
  {
    id: 'daejeon',
    name: '둔산 동물 응급센터',
    line: '대전 서구 둔산로 50',
    phone: '042-000-1191',
    region: '대전',
    lat: 36.351,
    lng: 127.378,
    joined: false,
  },
];

export function nearestEmergencyCenter(addressLine: string) {
  return (
    emergencyCenters.find((center) => addressLine.includes(center.region)) ?? emergencyCenters[0]
  );
}

export function nearestEmergencyCenterByPoint(lat: number, lng: number) {
  return emergencyCenters.reduce((closest, center) =>
    distanceKm(center, lat, lng) < distanceKm(closest, lat, lng) ? center : closest,
  );
}

export function emergencyDistanceKm(center: EmergencyCenter, lat: number, lng: number) {
  return distanceKm(center, lat, lng);
}

export function formatEmergencyDistance(km: number) {
  if (km < 1) {
    return `${Math.max(1, Math.round(km * 1000))}m`;
  }
  return `${km.toFixed(1)}km`;
}

export function emergencyPhoneHref(phone: string) {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

function distanceKm(center: EmergencyCenter, lat: number, lng: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const latDelta = toRad(center.lat - lat);
  const lngDelta = toRad(center.lng - lng);
  const arc =
    Math.sin(latDelta / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(center.lat)) * Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}
