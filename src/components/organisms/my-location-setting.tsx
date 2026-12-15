import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MyLocationSetting() {
  return (
    <MyScreen
      title="위치기반 서비스 이용관리"
      lead="가까운 병원과 상담 연결에 현재 위치가 쓰입니다."
      backHref="/my/settings"
    >
      <Section tone="white" className="flex flex-col gap-3 border border-[#eadfd9] p-4">
        <Text size="caption">
          위치기반 서비스 이용 동의 내용이 여기에 표시됩니다. 실시간 상담과 병원 예약에 현재 위치가
          사용됩니다.
        </Text>
        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            name="location"
            defaultChecked
            aria-label="위치기반 서비스 이용 동의"
          />
          <span>
            <Text as="span" size="caption" weight="medium">
              위치기반 서비스 이용 동의
            </Text>
            <Text size="caption" tone="muted">
              실시간 상담 및 병원 예약을 진행하시려면 동의가 되어야 합니다.
            </Text>
          </span>
        </label>
      </Section>
    </MyScreen>
  );
}
