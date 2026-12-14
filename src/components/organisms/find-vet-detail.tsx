import Link from '@/components/ui/app-link';
import { findHospital, findVet, reviewsFor } from '@/domains/find/domain/catalog';
import { BoardScreen } from '@/components/templates/board-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function FindVetDetail({ id }: { id: string }) {
  const vet = findVet(id);
  if (!vet) {
    return (
      <BoardScreen title="수의사" backHref="/find/vets">
        <Text>수의사를 찾을 수 없습니다.</Text>
      </BoardScreen>
    );
  }
  const hospital = findHospital(vet.hospitalId);
  const reviews = reviewsFor(vet.id).slice(0, 2);
  return (
    <BoardScreen
      title={vet.name}
      backHref="/find/vets"
      footer={
        <Link
          href={`/find/reserve?vet=${vet.id}&hospital=${vet.hospitalId}`}
          className={myPrimaryClass}
        >
          이 의사에게 내원 진료 신청하기
        </Link>
      }
    >
      <Section tone="white" className="flex flex-col gap-2 border border-[#e6d8d2] p-4">
        <Text weight="bold">{vet.role}</Text>
        <Text>
          {vet.rating} · 후기 {vet.reviews}개
        </Text>
        <Text size="caption">{vet.tags.join(' · ')}</Text>
        <Text size="caption" tone="muted">
          진료분야
        </Text>
        <Text size="caption">
          소속 병원{' '}
          <Link href={`/find/hospitals/${vet.hospitalId}`} className="font-bold text-[#4e3b3d]">
            {hospital?.name}
          </Link>
        </Text>
        <Text size="caption">이력 {vet.career}</Text>
        <Text size="caption">학력 {vet.education}</Text>
      </Section>
      <Section tone="white" className="flex flex-col gap-3 border border-[#e6d8d2] p-4">
        <div className="flex items-center justify-between">
          <Text weight="bold">후기({vet.reviews}건)</Text>
          <Link href={`/find/vets/${vet.id}/reviews`} className="text-xs font-bold text-[#4e3b3d]">
            더보기
          </Link>
        </div>
        {reviews.map((review) => (
          <Link
            key={review.id}
            href={`/find/vets/${vet.id}/reviews/${review.id}`}
            className="flex flex-col gap-1"
          >
            <Text size="caption" weight="bold">
              {review.author}
            </Text>
            <Text size="caption" className="line-clamp-3">
              {review.body}
            </Text>
            <Text size="caption" tone="muted">
              {review.at}
              {review.edited ? ' (수정됨)' : ''} · 더보기+
            </Text>
          </Link>
        ))}
      </Section>
    </BoardScreen>
  );
}
