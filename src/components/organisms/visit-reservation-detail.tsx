import Link from '@/components/ui/app-link';
import { reservations } from '@/domains/my/domain/catalog';
import { ConfirmLink } from '@/components/molecules/confirm-link';
import { MyFact } from '@/components/molecules/my-fact';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function VisitReservationDetail({ id, cancelled }: { id: string; cancelled: boolean }) {
  const item = reservations.find((reservation) => reservation.id === id);
  if (!item) {
    return (
      <MyScreen title="내원 예약 상세 내역" lead="이 번호의 예약을 찾지 못했습니다.">
        <Text>예약을 찾을 수 없습니다.</Text>
      </MyScreen>
    );
  }
  const closed = cancelled || item.status === 'cancelled';
  return (
    <MyScreen
      title="내원 예약 상세 내역"
      lead="일정과 병원을 확인한 뒤 변경하거나 취소합니다."
      backHref="/my/reservations"
      footer={
        closed ? (
          <Link href="/find" className={myPrimaryClass}>
            재예약
          </Link>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <ConfirmLink
              href={`/my/reservations/${item.id}?cancelled=1`}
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
        )
      }
    >
      <Section tone="white" className="flex flex-col gap-1 border border-[#e6d8d2] p-4">
        <Text weight="bold">기본정보</Text>
        <MyFact label="종류" value={item.breed} />
        <MyFact label="이름" value={item.pet} />
        <MyFact label="나이" value={item.age} />
        <MyFact label="성별" value={item.gender} />
        <MyFact label="체중" value={item.weight} />
      </Section>
      <Section tone="white" className="flex flex-col gap-1 border border-[#e6d8d2] p-4">
        <Text weight="bold">병원진료</Text>
        <MyFact label="병원명" value={item.clinic} />
        <MyFact label="수의사 명" value={item.vet} />
        <MyFact label="증상" value={item.symptom} />
        <MyFact label="내원일자" value={item.visitAt} />
        <Text size="caption" weight="bold">
          증상메모
        </Text>
        <Text size="caption">{item.memo}</Text>
        {closed ? (
          <>
            <Text size="caption" weight="bold">
              취소사유
            </Text>
            <Text size="caption">{item.reason ?? '예약을 취소했습니다.'}</Text>
          </>
        ) : null}
        {item.status === 'confirmed' && !cancelled ? (
          <Text size="caption" tone="muted">
            예약 취소는 내원 3일 전까지만 가능합니다.
          </Text>
        ) : null}
      </Section>
    </MyScreen>
  );
}
