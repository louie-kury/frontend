import Link from '@/components/ui/app-link';
import { savedVets } from '@/domains/my/domain/catalog';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MySavedVet() {
  const vet = savedVets[0];
  return (
    <MyScreen
      title={vet.name}
      lead="저장해 둔 수의사입니다. 아래에서 내원을 신청할 수 있습니다."
      footer={
        <Link href="/find/reserve?hospital=on&vet=kim" className={myPrimaryClass}>
          이 의사에게 내원 진료 신청하기
        </Link>
      }
    >
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">{vet.role}</Text>
        <Text>
          {vet.rating} · {vet.reviews}
        </Text>
        <Text size="caption">{vet.tags.join(' · ')}</Text>
        <Text size="caption" tone="muted">
          진료분야
        </Text>
        <Text size="caption">소속 병원 {vet.clinic}</Text>
        <Text size="caption">이력 {vet.career}</Text>
        <Text size="caption">학력 {vet.education}</Text>
      </Section>
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">후기(114건)</Text>
        <Text size="caption" weight="bold">
          초코맘마먹자
        </Text>
        <Text size="caption">
          저희집 강아지가 밥을 먹으면 자꾸 토하고 기침을 해서 상담을 요청했는데, 내원하는 게
          좋겠다고 안내해 주셨습니다.
        </Text>
        <Text size="caption" tone="muted">
          2026.10.19
        </Text>
      </Section>
    </MyScreen>
  );
}
