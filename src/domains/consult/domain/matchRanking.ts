export type MatchCandidate = {
  vetUuid: string;
  specialty: string;
  latitude: number | null;
  longitude: number | null;
  rating: number;
};

const DISTANCE_WAVES_KM = [3, 8, 20];

export function distanceKm(fromLat: number, fromLng: number, toLat: number, toLng: number) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(fromLat)) * Math.cos(toRad(toLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function sameCondition(specialty: string, department: string) {
  const left = specialty.trim();
  const right = department.trim();
  if (!left || !right) return false;
  return left === right || left.includes(right) || right.includes(left);
}

export function chooseMatchVet<T extends MatchCandidate>(input: {
  vets: T[];
  department: string;
  declinedVetUuids: string[];
  blockedVetUuids: string[];
  busyVetUuids: string[];
  userLat: number | null;
  userLng: number | null;
  criteria: string;
}): T | undefined {
  const declined = new Set(input.declinedVetUuids.filter(Boolean));
  const blocked = new Set(input.blockedVetUuids.filter(Boolean));
  const busy = new Set(input.busyVetUuids.filter(Boolean));
  const eligible = input.vets.filter(
    (vet) => !declined.has(vet.vetUuid) && !blocked.has(vet.vetUuid) && !busy.has(vet.vetUuid),
  );
  if (eligible.length === 0) return undefined;

  const departmentMatches = eligible.filter((vet) =>
    sameCondition(vet.specialty, input.department),
  );
  const candidates = departmentMatches.length > 0 ? departmentMatches : eligible;

  const origin =
    input.userLat != null &&
    input.userLng != null &&
    Number.isFinite(input.userLat) &&
    Number.isFinite(input.userLng)
      ? { lat: input.userLat, lng: input.userLng }
      : null;
  const ranked = candidates.map((vet) => ({
    vet,
    distance:
      origin && vet.latitude != null && vet.longitude != null
        ? distanceKm(origin.lat, origin.lng, vet.latitude, vet.longitude)
        : Number.POSITIVE_INFINITY,
  }));
  const byDistance = input.criteria.includes('거리');
  const sort = (rows: typeof ranked) =>
    [...rows].sort((left, right) => {
      if (byDistance) {
        return left.distance - right.distance || right.vet.rating - left.vet.rating;
      }
      return right.vet.rating - left.vet.rating || left.distance - right.distance;
    });

  if (byDistance && origin && departmentMatches.length > 0) {
    for (const radius of DISTANCE_WAVES_KM) {
      const near = ranked.filter((row) => row.distance <= radius);
      if (near.length > 0) return sort(near)[0]?.vet;
    }
  }
  if (departmentMatches.length === 0 || (byDistance && origin)) return candidates[0];
  return sort(ranked)[0]?.vet;
}
