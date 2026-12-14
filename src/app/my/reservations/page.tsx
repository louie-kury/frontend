import { Suspense } from 'react';
import type { ReservationStatus } from '@/domains/my/domain/catalog';
import { MyGate } from '@/components/molecules/my-gate';
import { MyReservations } from '@/components/organisms/my-reservations';
import { ReservationPetFilter } from '@/components/organisms/reservation-pet-filter';
import { compactQuery, firstQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

const statuses = ['waiting', 'confirmed', 'cancelled'] as const;
const sorts = ['신청일자 순', '내원일자 순', '병원 순'] as const;

export default function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = firstQuery(await searchParams);
  const status: ReservationStatus = statuses.includes(query.status as ReservationStatus)
    ? (query.status as ReservationStatus)
    : 'waiting';
  const sort = sorts.includes(query.sort as (typeof sorts)[number])
    ? (query.sort as (typeof sorts)[number])
    : '신청일자 순';
  const pets = query.pets?.split(',').filter(Boolean) ?? [];
  const hidden = query.hide?.split(',').filter(Boolean) ?? [];
  return (
    <MyGate>
      <MyReservations
        notice={query.notice}
        status={status}
        sort={sort}
        pets={pets}
        hidden={hidden}
        petFilter={
          <ReservationPetFilter
            pathname="/my/reservations"
            query={compactQuery({ notice: query.notice, status, sort, hide: hidden.join(',') })}
            selected={pets}
          />
        }
      />
    </MyGate>
  );
}
