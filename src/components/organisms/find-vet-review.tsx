import Link from '@/components/ui/app-link';
import { findVet, vetReview } from '@/domains/find/domain/catalog';
import { BoardScreen } from '@/components/templates/board-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function FindVetReview({ vetId, reviewId }: { vetId: string; reviewId: string }) {
  const vet = findVet(vetId);
  const review = vetReview(reviewId);
  if (!vet || !review || review.vetId !== vet.id) {
    return (
      <BoardScreen title="후기" backHref={`/find/vets/${vetId}/reviews`}>
        <Text>후기를 찾을 수 없습니다.</Text>
      </BoardScreen>
    );
  }
  return (
    <BoardScreen
      title={vet.name}
      backHref={`/find/vets/${vet.id}/reviews`}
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
        <Text weight="bold">{review.author}</Text>
        <Text size="caption" tone="muted">
          {review.at}
          {review.edited ? ' (수정됨)' : ''}
        </Text>
        <Text size="caption">{review.body}</Text>
      </Section>
    </BoardScreen>
  );
}
