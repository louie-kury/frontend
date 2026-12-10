import type { BoardShare } from '@/domains/board/domain/catalog';
import { PetIcon } from '@/components/atoms/pet-icon';

export function ConsultShareCard({ share }: { share: BoardShare }) {
  return (
    <div className="mt-2 rounded-xl bg-[#f6f0eb] px-3 py-2.5">
      <p className="flex items-center gap-1 text-[12px] leading-4 text-[#8d7266]">
        <PetIcon name="bone" className="size-3.5" />
        상담 기록
      </p>
      <dl className="mt-1 grid grid-cols-[3.25rem_1fr] gap-y-0.5 text-[14px] leading-5">
        <dt className="text-[#8d7266]">증상</dt>
        <dd className="text-[#4e3b3d]">{share.symptom}</dd>
        <dt className="text-[#8d7266]">방식</dt>
        <dd className="text-[#4e3b3d]">{share.method}</dd>
        <dt className="text-[#8d7266]">날짜</dt>
        <dd className="text-[#4e3b3d]">{share.date}</dd>
      </dl>
    </div>
  );
}
