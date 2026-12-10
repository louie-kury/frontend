import Link from 'next/link';
import { findHospital, vetsAt } from '@/domains/find/domain/catalog';
import { ConfirmLink } from '@/components/molecules/confirm-link';
import { BoardScreen } from '@/components/templates/board-screen';
import { Text } from '@/components/ui/type';

export function FindHospitalDetail({ id }: { id: string }) {
  const hospital = findHospital(id);
  if (!hospital) {
    return (
      <BoardScreen title="병원 및 수의사 찾기" backHref="/find">
        <Text>병원을 찾을 수 없습니다.</Text>
      </BoardScreen>
    );
  }
  const doctors = vetsAt(hospital.id);
  return (
    <BoardScreen
      title={hospital.name}
      backHref="/find"
      footer={
        <ConfirmLink
          href={`/find/reserve?hospital=${hospital.id}`}
          label="내원 예약 신청"
          title="선택된 수의사가 없을 경우 병원에서 배정하여 예약이 진행됩니다. 예약하시겠습니까?"
          body="내원하여 대면 진료만 진행됩니다."
          confirmLabel="예약"
        />
      }
    >
      <div className="-mx-5 border-y border-[#e6d8d2]">
        <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1.5 px-5 py-3 text-[14px] leading-5">
          <dt className="text-[#8d7266]">주소</dt>
          <dd className="text-[#4e3b3d]">{hospital.address}</dd>
          <dt className="text-[#8d7266]">진료</dt>
          <dd className="text-[#4e3b3d]">{hospital.departments.join(' · ')}</dd>
          <dt className="text-[#8d7266]">시간</dt>
          <dd className="text-[#4e3b3d]">{hospital.hours}</dd>
          <dt className="text-[#8d7266]">휴진</dt>
          <dd className="text-[#4e3b3d]">{hospital.closed}</dd>
          <dt className="text-[#8d7266]">전화</dt>
          <dd className="text-[#4e3b3d]">{hospital.phone}</dd>
          <dt className="text-[#8d7266]">안내</dt>
          <dd className="text-[#4e3b3d]">{hospital.badges.join(' · ')}</dd>
        </dl>
      </div>
      <p className="text-[14px] leading-6 text-[#4e3b3d]">{hospital.intro}</p>
      <p className="text-[12px] leading-4 text-[#8d7266]">{hospital.site}</p>
      <div className="-mx-5 border-t border-[#e6d8d2]">
        <p className="px-5 pt-3 text-[13px] leading-5 text-[#8d7266]">
          소속 수의사 {doctors.length}명
        </p>
        {doctors.map((vet) => (
          <Link
            key={vet.id}
            href={`/find/vets/${vet.id}`}
            className="block border-b border-[#e6d8d2] px-5 py-3"
          >
            <p className="text-[15px] leading-6 font-medium text-[#4e3b3d]">{vet.name}</p>
            <p className="text-[13px] leading-5 text-[#8d7266]">
              {vet.role} · {vet.field} · {vet.rating}
            </p>
            <p className="text-[13px] leading-5 text-[#4e3b3d]">
              {vet.tags.slice(0, 3).join(' · ')}
            </p>
          </Link>
        ))}
      </div>
    </BoardScreen>
  );
}
