import Link from 'next/link';
import { HospitalBookmarkButton } from '@/components/molecules/hospital-bookmark-button';
import type { FindHospital } from '@/domains/find/domain/catalog';

const cardClass =
  'flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]';

export function FindHospitalCard({
  hospital,
  saved = false,
}: {
  hospital: FindHospital;
  saved?: boolean;
}) {
  return (
    <article className={cardClass}>
      <div className="flex items-start justify-between gap-2">
        <Link href={`/find/hospitals/${hospital.id}`} className="min-w-0 flex-1">
          <h2 className="text-[17px] leading-6 font-bold text-[#4e3b3d]">{hospital.name}</h2>
        </Link>
        <HospitalBookmarkButton hospitalId={hospital.id} saved={saved} />
      </div>
      <Link href={`/find/hospitals/${hospital.id}`} className="flex flex-col gap-3">
        <p className="text-xs leading-[18px] text-[#8d7266]">
          평점 {hospital.rating} · 찜 {hospital.likes}
        </p>
        <p className="text-sm leading-[22px] text-[#8d7266]">{hospital.address}</p>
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
        <p className="text-sm leading-[22px] break-keep text-[#4e3b3d]">
          {hospital.hours} · 수의사 {hospital.vets}명
        </p>
        <p className="text-sm leading-[22px] break-keep text-[#8d7266]">
          {hospital.departments.join(' · ')}
        </p>
      </Link>
    </article>
  );
}
