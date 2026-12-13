import Image from 'next/image';

export function HospitalCard() {
  return (
    <article className="w-full overflow-hidden rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9]">
      <div className="relative h-36 w-full">
        <Image
          src="/home/hospital.png"
          alt="동물병원 실내"
          fill
          className="object-cover"
          sizes="calc(100vw - 3rem)"
        />
      </div>
      <div className="flex flex-col gap-1.5 p-4">
        <h3 className="text-base leading-6 font-bold text-[#4e3b3d]">포포 동물병원 · 예시</h3>
        <p className="text-xs leading-[18px] font-medium text-[#77565e]">
          일반진료 · 반려동물 건강 상담
        </p>
        <p className="text-[11px] leading-[17px] text-[#7d6969]">
          진료과목과 운영시간을 확인해 보세요.
        </p>
      </div>
    </article>
  );
}
