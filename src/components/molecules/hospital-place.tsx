import Image from 'next/image';
import type { FindHospital } from '@/domains/find/domain/catalog';

export function HospitalPlace({ hospital }: { hospital: FindHospital }) {
  const pad = 0.006;
  const bbox = [
    hospital.longitude - pad,
    hospital.latitude - pad,
    hospital.longitude + pad,
    hospital.latitude + pad,
  ].join(',');
  const map = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${hospital.latitude}%2C${hospital.longitude}`;
  const external = `https://www.openstreetmap.org/?mlat=${hospital.latitude}&mlon=${hospital.longitude}#map=17/${hospital.latitude}/${hospital.longitude}`;

  return (
    <section className="flex flex-col gap-3">
      <Image
        src={hospital.photo}
        alt={`${hospital.name} 대표 사진`}
        width={800}
        height={360}
        className="h-44 w-full rounded-[22px] object-cover"
      />
      <div className="overflow-hidden rounded-[22px] border border-[#e6d8d2] bg-white">
        <iframe title={`${hospital.name} 위치`} src={map} className="h-44 w-full" loading="lazy" />
        <div className="flex flex-col gap-2 p-4 text-sm leading-[22px]">
          <p className="text-[#4e3b3d]">{hospital.address}</p>
          <a href={`tel:${hospital.phone}`} className="font-bold text-[#4e3b3d]">
            {hospital.phone}
          </a>
          <a
            href={external}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#77565e]"
          >
            지도에서 보기
          </a>
        </div>
      </div>
    </section>
  );
}
