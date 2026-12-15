import Link from '@/components/ui/app-link';
import { hospitalVets, savedHospitals } from '@/domains/my/domain/catalog';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MySavedHospital() {
  const hospital = savedHospitals[0];
  return (
    <MyScreen
      lead="저장해 둔 병원입니다. 소속 수의사로 이어서 볼 수 있습니다."
      title={hospital.name}
      footer={
        <Link href="/find/reserve?hospital=on" className={myPrimaryClass}>
          내원 예약 신청
        </Link>
      }
    >
      <div className="flex flex-wrap gap-1">
        {hospital.badges.map((badge) => (
          <span
            key={badge}
            className="rounded-full bg-[#efe4dc] px-2.5 py-1 text-[11px] font-bold text-[#4e3b3d]"
          >
            {badge}
          </span>
        ))}
      </div>
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">병원 운영 안내</Text>
        <Text size="caption">{hospital.hours}</Text>
        <Text size="caption">{hospital.address}</Text>
        <Text size="caption">전화번호 {hospital.phone}</Text>
        <Text size="caption">{hospital.closed}</Text>
        <Text size="caption">홈페이지 {hospital.site}</Text>
      </Section>
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">병원소개</Text>
        <Text size="caption">{hospital.intro}</Text>
        <Text size="caption">{hospital.departments.join(' · ')}</Text>
      </Section>
      <Section tone="white" className="flex flex-col gap-3 p-4">
        <Text weight="bold">소속의사 · 총 {hospitalVets.length}건</Text>
        {hospitalVets.map((vet) => (
          <div key={vet.name}>
            <Text weight="medium">{vet.name}</Text>
            <Text size="caption" tone="muted">
              {vet.role} · {vet.field} · {vet.rating}
            </Text>
            <Link href="/my/saved/vet" className="text-xs font-bold text-[#4e3b3d]">
              상세보기
            </Link>
          </div>
        ))}
      </Section>
    </MyScreen>
  );
}
