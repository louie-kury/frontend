import Link from '@/components/ui/app-link';
import {
  findDistricts,
  findHospitals,
  findRegions,
  findVets,
  matchesRatingSearch,
  vetSorts,
} from '@/domains/find/domain/catalog';
import { EmergencyMap } from '@/components/molecules/emergency-map';
import { QuerySelect } from '@/components/molecules/query-select';
import { SegmentLink } from '@/components/molecules/segment-link';
import { BoardScreen } from '@/components/templates/board-screen';
import { compactQuery, withQuery, type Query } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

export function FindVets({ query }: { query: Query }) {
  const region = findRegions.includes(query.region as (typeof findRegions)[number])
    ? (query.region as (typeof findRegions)[number])
    : '부산';
  const district = findDistricts.includes(query.district as (typeof findDistricts)[number])
    ? (query.district as (typeof findDistricts)[number])
    : '전체';
  const sort = vetSorts.includes(query.sort as (typeof vetSorts)[number])
    ? (query.sort as (typeof vetSorts)[number])
    : '평점높은순';
  const keyword = query.q?.trim() ?? '';
  const mapOpen = query.map === '1';
  const state = compactQuery({
    q: keyword,
    region,
    district: district === '전체' ? '' : district,
    sort,
    map: mapOpen ? '1' : '',
  });
  const items = findVets
    .filter((vet) => {
      const hospital = findHospitals.find((item) => item.id === vet.hospitalId);
      if (
        keyword &&
        !`${vet.name}${hospital?.name ?? ''}`.includes(keyword) &&
        !matchesRatingSearch(vet.rating, keyword)
      ) {
        return false;
      }
      if (district !== '전체' && !hospital?.address.includes(district)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === '후기많은순') return b.reviews - a.reviews;
      if (sort === '후기작은순') return a.reviews - b.reviews;
      const rating = Number(b.rating) - Number(a.rating);
      return sort === '평점낮은순' ? -rating : rating;
    });

  return (
    <BoardScreen title="병원 및 수의사 찾기" backHref="/find">
      <SegmentedControl label="찾기 대상" columns={2}>
        <SegmentLink href={withQuery('/find', state, { sort: '', map: '' })} pressed={false}>
          병원
        </SegmentLink>
        <SegmentLink href={withQuery('/find/vets', state, {})} pressed>
          수의사
        </SegmentLink>
      </SegmentedControl>
      <section className="flex flex-col gap-4 rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
        <form action="/find/vets" className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#8d7266]">검색</span>
          <div className="flex gap-2">
            <input
              name="q"
              defaultValue={keyword}
              placeholder="수의사, 병원 이름 또는 평점"
              aria-label="수의사, 병원 이름 또는 평점"
              className="h-11 min-w-0 flex-1 rounded-xl border-0 bg-[#faf6f2] px-3 text-[16px] text-[#4e3b3d] outline-none placeholder:text-[#8d7266]"
            />
            {Object.entries(state)
              .filter(([key]) => key !== 'q')
              .map(([key, value]) => (
                <input key={key} type="hidden" name={key} value={value} />
              ))}
            <button
              type="submit"
              className="h-11 shrink-0 rounded-xl bg-[#4e3b3d] px-4 text-sm font-bold text-white"
            >
              검색
            </button>
          </div>
        </form>
        <div className="grid grid-cols-2 gap-2">
          <QuerySelect
            label="지역"
            layout="field"
            pathname="/find/vets"
            name="region"
            value={region}
            options={findRegions}
            query={state}
          />
          <QuerySelect
            label="구·군"
            layout="field"
            pathname="/find/vets"
            name="district"
            value={district}
            options={findDistricts}
            query={{ ...state, district }}
          />
        </div>
        {keyword || district !== '전체' ? (
          <Link
            href={withQuery('/find/vets', state, { q: '', district: '' })}
            className="self-end text-xs font-medium text-[#77565e]"
          >
            조건 지우기
          </Link>
        ) : null}
      </section>
      <Link
        href={withQuery('/find/vets', state, { map: mapOpen ? '' : '1' })}
        className="self-start text-sm font-medium text-[#4e3b3d]"
      >
        {mapOpen ? '지도 접기' : '지도 보기'}
      </Link>
      {mapOpen ? (
        <div className="h-64 shrink-0 overflow-hidden rounded-[22px] shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <EmergencyMap
            lat={35.1145}
            lng={129.0403}
            name="부산 동구"
            user={null}
            center={{ lat: 35.1145, lng: 129.0403 }}
          />
        </div>
      ) : null}
      <div className="flex items-center justify-between">
        <Text size="caption" tone="muted">
          검색결과 · 총 {items.length}건
        </Text>
        <QuerySelect
          label="정렬"
          layout="inline"
          pathname="/find/vets"
          name="sort"
          value={sort}
          options={vetSorts}
          query={state}
        />
      </div>
      {items.length === 0 ? (
        <Text className="py-16 text-center">검색된 내용이 없습니다.</Text>
      ) : (
        items.map((vet) => {
          const hospital = findHospitals.find((item) => item.id === vet.hospitalId);
          return (
            <Section
              key={vet.id}
              tone="white"
              className="flex flex-col gap-1 border border-[#e6d8d2] p-4"
            >
              <Text weight="bold">{vet.name}</Text>
              <Text size="caption">
                평점 {vet.rating} · {vet.field} · {vet.hours}
              </Text>
              <Text size="caption" tone="muted">
                {hospital?.name} · {hospital?.address}
              </Text>
              <Text size="caption">{vet.tags.slice(0, 2).join(' · ')}</Text>
              <div className="mt-1 flex gap-2">
                <Link href={`/find/vets/${vet.id}`} className="text-xs font-bold text-[#4e3b3d]">
                  상세보기
                </Link>
                <Link
                  href={`/find/reserve?vet=${vet.id}&hospital=${vet.hospitalId}`}
                  className="text-xs font-bold text-[#4e3b3d]"
                >
                  내원 예약
                </Link>
              </div>
            </Section>
          );
        })
      )}
    </BoardScreen>
  );
}
