import type { ConsultPlacePort } from '@/domains/consult/application/port';
import { consultPlaces } from '@/domains/consult/domain/catalog';

export const localPlaceCatalog: ConsultPlacePort = {
  search(query: string) {
    const needle = query.trim();
    if (!needle) {
      return [];
    }
    return consultPlaces.filter(
      (place) => place.name.includes(needle) || place.line.includes(needle),
    );
  },
};
