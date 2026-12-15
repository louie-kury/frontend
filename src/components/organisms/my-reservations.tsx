import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { reservations, type ReservationStatus } from '@/domains/my/domain/catalog';
import { ConfirmLink } from '@/components/molecules/confirm-link';
import { MyFact } from '@/components/molecules/my-fact';
import { QuerySelect } from '@/components/molecules/query-select';
import { SegmentLink } from '@/components/molecules/segment-link';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { compactQuery, withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { MyEmpty } from '@/components/molecules/my-empty';
import { Text } from '@/components/ui/type';

const tabs = [
  { id: 'waiting', label: '예약대기' },
  { id: 'confirmed', label: '예약확정' },
  { id: 'cancelled', label: '예약취소' },
] as const;

const sorts = ['신청일자 순', '내원일자 순', '병원 순'] as const;

export function MyReservations({
  notice,
  status,
  sort,
  pets,
  hidden,
  petFilter,
}: {
  notice?: string;
  status: ReservationStatus;
  sort: (typeof sorts)[number];
  pets: string[];
  hidden: string[];
  petFilter: ReactNode;
}) {
  const items = reservations
    .filter(
      (item) =>
        item.status === status &&
        !hidden.includes(item.id) &&
        (pets.length === 0 || pets.includes(item.pet)),
    )
    .sort((a, b) => {
      if (sort === '병원 순') return a.clinic.localeCompare(b.clinic, 'ko');
      if (sort === '내원일자 순') return a.visitAt.localeCompare(b.visitAt);
      return b.requestedAt.localeCompare(a.requestedAt);
    });
  const query = compactQuery({
    notice,
    status,
    sort,
    pets: pets.join(','),
    hide: hidden.join(','),
  });

  return (
    <MyScreen
      title="내원 예약 관리"
      lead="상태별로 예약을 확인하고, 대기 중인 예약은 바꾸거나 취소할 수 있습니다."
      notice={notice === 'reserved' ? '내원 예약이 접수되었습니다.' : undefined}
    >
      <SegmentedControl label="예약 상태" columns={3}>
        {tabs.map((item) => (
          <SegmentLink
            key={item.id}
            href={withQuery('/my/reservations', query, { status: item.id })}
            pressed={status === item.id}
          >
            {item.label}
          </SegmentLink>
        ))}
      </SegmentedControl>
      <div className="flex items-center justify-between">
        {petFilter}
        <QuerySelect
          label="정렬"
          pathname="/my/reservations"
          name="sort"
          value={sort}
          options={sorts}
          query={query}
        />
      </div>
      {items.length === 0 ? (
        <MyEmpty
          title="예약 내역이 없습니다."
          body="병원을 찾아 내원 일정을 잡아 보세요."
          action={
            <Link href="/find" className={myPrimaryClass}>
              병원 검색
            </Link>
          }
        />
      ) : (
        items.map((item) => (
          <Section
            key={item.id}
            tone="white"
            className="flex flex-col gap-2 rounded-[22px] border border-[#eadfd9] p-4"
          >
            <Link href={`/my/reservations/${item.id}`} className="flex flex-col gap-1">
              <Text weight="bold">{item.pet}</Text>
              <MyFact label="신청일자" value={item.requestedAt} />
              <MyFact label="증상" value={item.symptom} />
              <MyFact label="병원" value={item.clinic} />
              <MyFact label="수의사" value={item.vet} />
              <MyFact label="내원일자" value={item.visitAt} />
            </Link>
            {status === 'cancelled' && item.reason ? (
              <>
                <Text size="caption" weight="bold">
                  취소사유
                </Text>
                <Text size="caption" className="line-clamp-2">
                  {item.reason}
                </Text>
                <Link href="/find" className={`${myPrimaryClass} mt-2`}>
                  재예약
                </Link>
              </>
            ) : null}
            {status === 'waiting' ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <ConfirmLink
                  href={withQuery('/my/reservations', query, {
                    hide: [...hidden, item.id].join(','),
                  })}
                  label="예약 취소"
                  title="예약을 취소하시겠습니까?"
                  confirmLabel="확인"
                  className={mySecondaryClass}
                />
                <Link
                  href="/find/reserve?hospital=on&vet=kim"
                  className={`${mySecondaryClass} flex items-center justify-center`}
                >
                  예약 변경
                </Link>
              </div>
            ) : null}
            {status === 'confirmed' ? (
              <>
                <Text size="caption" tone="muted">
                  예약 취소는 내원 3일 전까지만 가능합니다.
                </Text>
                <ConfirmLink
                  href={withQuery('/my/reservations', query, {
                    hide: [...hidden, item.id].join(','),
                  })}
                  label="예약 취소"
                  title="예약을 취소하시겠습니까?"
                  confirmLabel="확인"
                  className={`${mySecondaryClass} mt-2`}
                />
              </>
            ) : null}
          </Section>
        ))
      )}
    </MyScreen>
  );
}
