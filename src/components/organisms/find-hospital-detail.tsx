import Link from '@/components/ui/app-link';
import { findHospital, vetsAt } from '@/domains/find/domain/catalog';
import { loadBookmarkedHospitalIds } from '@/domains/find/interface/bookmarkActions';
import { ConfirmLink } from '@/components/molecules/confirm-link';
import { HospitalBookmarkButton } from '@/components/molecules/hospital-bookmark-button';
import { HospitalPlace } from '@/components/molecules/hospital-place';
import { BoardScreen } from '@/components/templates/board-screen';
import { Text } from '@/components/ui/type';

const cardClass = 'rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]';

export async function FindHospitalDetail({ id }: { id: string }) {
  const hospital = findHospital(id);
  const saved = hospital ? (await loadBookmarkedHospitalIds()).includes(hospital.id) : false;
  if (!hospital) {
    return (
      <BoardScreen title="병원 및 수의사 찾기" backHref="/find">
        <div className={`${cardClass} py-12 text-center`}>
          <Text>병원을 찾을 수 없습니다.</Text>
        </div>
      </BoardScreen>
    );
  }
  const doctors = vetsAt(hospital.id);
  const site = hospital.site.startsWith('http') ? hospital.site : `https://${hospital.site}`;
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
      <section className={`${cardClass} flex flex-col gap-3`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#77565e]">동물병원</p>
            <h2 className="mt-1 text-lg leading-7 font-bold text-[#4e3b3d]">{hospital.name}</h2>
            <p className="mt-1 text-sm leading-[22px] text-[#8d7266]">{hospital.address}</p>
          </div>
          <HospitalBookmarkButton hospitalId={hospital.id} saved={saved} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {hospital.badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full bg-[#faf6f2] px-2.5 py-1 text-xs font-medium text-[#77565e]"
            >
              {badge}
            </span>
          ))}
        </div>
        <p className="text-sm leading-6 text-[#4e3b3d]">{hospital.intro}</p>
      </section>
      <HospitalPlace hospital={hospital} />
      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-bold text-[#4e3b3d]">진료 안내</h2>
        <dl
          className={`${cardClass} grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-3 text-sm leading-[22px]`}
        >
          <dt className="text-[#8d7266]">주소</dt>
          <dd className="text-[#4e3b3d]">{hospital.address}</dd>
          <dt className="text-[#8d7266]">전화</dt>
          <dd>
            <a href={`tel:${hospital.phone}`} className="font-medium text-[#4e3b3d]">
              {hospital.phone}
            </a>
          </dd>
          <dt className="text-[#8d7266]">시간</dt>
          <dd className="text-[#4e3b3d]">{hospital.hours}</dd>
          <dt className="text-[#8d7266]">휴진</dt>
          <dd className="text-[#4e3b3d]">{hospital.closed}</dd>
          <dt className="text-[#8d7266]">홈페이지</dt>
          <dd>
            <a
              href={site}
              target="_blank"
              rel="noreferrer"
              className="font-medium break-all text-[#77565e]"
            >
              {hospital.site}
            </a>
          </dd>
        </dl>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-bold text-[#4e3b3d]">진료 과목</h2>
        <div className="flex flex-wrap gap-2">
          {hospital.departments.map((item) => (
            <span
              key={item}
              className="rounded-full bg-white px-3 py-1.5 text-sm text-[#4e3b3d] shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]"
            >
              {item}
            </span>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-sm font-bold text-[#4e3b3d]">소속 수의사 {doctors.length}명</h2>
        {doctors.length === 0 ? (
          <div className={`${cardClass} py-8 text-center`}>
            <Text tone="muted">등록된 수의사가 없습니다.</Text>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {doctors.map((vet) => (
              <Link key={vet.id} href={`/find/vets/${vet.id}`} className={`${cardClass} block`}>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[16px] leading-6 font-bold text-[#4e3b3d]">{vet.name}</p>
                  <p className="shrink-0 text-sm font-medium text-[#77565e]">{vet.rating}</p>
                </div>
                <p className="mt-1 text-sm leading-[22px] text-[#8d7266]">
                  {vet.role} · {vet.field}
                </p>
                <p className="mt-2 text-sm leading-[22px] text-[#4e3b3d]">
                  {vet.tags.slice(0, 3).join(' · ')}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </BoardScreen>
  );
}
