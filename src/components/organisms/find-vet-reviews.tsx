import Link from '@/components/ui/app-link';
import { findVet, reviewsFor } from '@/domains/find/domain/catalog';
import { QuerySelect } from '@/components/molecules/query-select';
import { BoardScreen } from '@/components/templates/board-screen';
import { compactQuery } from '@/lib/query';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

const sorts = ['최신순', '별점 높은 순', '별점 낮은 순'] as const;

export function FindVetReviews({ id, sort }: { id: string; sort: (typeof sorts)[number] }) {
  const vet = findVet(id);
  if (!vet) {
    return (
      <BoardScreen title="후기" backHref="/find/vets">
        <Text>수의사를 찾을 수 없습니다.</Text>
      </BoardScreen>
    );
  }
  const items = [...reviewsFor(id)].sort((a, b) => {
    if (sort === '별점 높은 순') return b.rating - a.rating;
    if (sort === '별점 낮은 순') return a.rating - b.rating;
    return 0;
  });
  return (
    <BoardScreen
      title={vet.name}
      backHref={`/find/vets/${vet.id}`}
      footer={
        <Link
          href={`/find/reserve?vet=${vet.id}&hospital=${vet.hospitalId}`}
          className={myPrimaryClass}
        >
          이 의사에게 내원 진료 신청하기
        </Link>
      }
    >
      <div className="flex items-center justify-between">
        <Text weight="bold">후기({vet.reviews}건)</Text>
        <QuerySelect
          label="후기 정렬"
          pathname={`/find/vets/${vet.id}/reviews`}
          name="sort"
          value={sort}
          options={sorts}
          query={compactQuery({ sort })}
        />
      </div>
      {items.map((review) => (
        <Link key={review.id} href={`/find/vets/${vet.id}/reviews/${review.id}`}>
          <Section tone="white" className="flex flex-col gap-1 border border-[#e6d8d2] p-4">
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
          </Section>
        </Link>
      ))}
    </BoardScreen>
  );
}
