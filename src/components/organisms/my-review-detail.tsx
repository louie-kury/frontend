import Link from '@/components/ui/app-link';
import { reviewBody } from '@/domains/my/domain/catalog';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MyReviewDetail({ edited }: { edited?: boolean }) {
  return (
    <MyScreen
      title="김길동 수의사 리뷰 상세"
      footer={
        <Link href="/my/reviews" className={myPrimaryClass}>
          수정
        </Link>
      }
    >
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">고구마</Text>
        <Text size="caption" tone="muted">
          {edited ? '2026.10.19 (수정됨)' : '2026.10.19'}
        </Text>
        <Text size="caption">{reviewBody}</Text>
      </Section>
    </MyScreen>
  );
}
