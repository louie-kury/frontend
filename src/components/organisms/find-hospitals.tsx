import Link from 'next/link';
import {
  findDistricts,
  findHospitals,
  findRegions,
  hospitalSorts,
} from '@/domains/find/domain/catalog';
import { EmergencyMap } from '@/components/molecules/emergency-map';
import { FilterLink } from '@/components/molecules/filter-link';
import { QuerySelect } from '@/components/molecules/query-select';
import { SegmentLink } from '@/components/molecules/segment-link';
import { BoardScreen } from '@/components/templates/board-screen';
import { compactQuery, withQuery, type Query } from '@/lib/query';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

export function FindHospitals({ query }: { query: Query }) {
  const region = findRegions.includes(query.region as (typeof findRegions)[number])
    ? (query.region as (typeof findRegions)[number])
    : '부산';
  const district = findDistricts.includes(query.district as (typeof findDistricts)[number])
    ? (query.district as (typeof findDistricts)[number])
    : '전체';
  const sort = hospitalSorts.includes(query.sort as (typeof hospitalSorts)[number])
    ? (query.sort as (typeof hospitalSorts)[number])
    : '찜한순';
  const keyword = query.q?.trim() ?? '';
  const mapOpen = query.map !== '0';
  const state = compactQuery({
    q: keyword,
    region,
    district: district === '전체' ? '' : district,
    sort,
    night: query.night === '1' ? '1' : '',
    park: query.park === '1' ? '1' : '',
    map: mapOpen ? '' : '0',
  });
  const items = findHospitals
    .filter((item) => {
      if (keyword && !`${item.name}${item.address}`.includes(keyword)) return false;
      if (query.night === '1' && !item.badges.includes('24시')) return false;
      if (query.park === '1' && !item.badges.some((badge) => badge.includes('주차'))) return false;
      if (district !== '전체' && !item.address.includes(district)) return false;
      return true;
    })
    .sort((a, b) => (sort === '찜한순' ? b.likes - a.likes : 0));

  return (
    <BoardScreen title="병원 및 수의사 찾기" backHref="/my">
      <SegmentedControl label="찾기 대상" columns={2}>
        <SegmentLink href={withQuery('/find', state, {})} pressed>
          병원
        </SegmentLink>
        <SegmentLink href={withQuery('/find/vets', state, { sort: '' })} pressed={false}>
          수의사
        </SegmentLink>
      </SegmentedControl>
      <Text weight="bold">병원 찾기</Text>
      <form action="/find" className="flex gap-2">
        <input
          name="q"
          defaultValue={keyword}
          placeholder="지역·병원·수의사 명을 검색하세요."
          aria-label="지역·병원·수의사 명을 검색하세요."
          className="h-12 min-w-0 flex-1 rounded-xl border border-[#e6d8d2] bg-white px-3 text-[16px] text-[#4e3b3d] outline-none placeholder:text-[#8d7266]"
        />
        {Object.entries(state)
          .filter(([key]) => key !== 'q')
          .map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
        <button
          type="submit"
          className="h-11 shrink-0 rounded-xl bg-[#4e3b3d] px-3 text-xs font-bold text-white"
        >
          검색
        </button>
      </form>
      <div className="flex gap-2">
        <QuerySelect
          label="지역"
          pathname="/find"
          name="region"
          value={region}
          options={findRegions}
          query={state}
        />
        <QuerySelect
          label="구·군"
          pathname="/find"
          name="district"
          value={district}
          options={findDistricts}
          query={{ ...state, district }}
        />
      </div>
      <div className="flex gap-2">
        <FilterLink
          href={withQuery('/find', state, { night: query.night === '1' ? '' : '1' })}
          pressed={query.night === '1'}
        >
          24시
        </FilterLink>
        <FilterLink
          href={withQuery('/find', state, { park: query.park === '1' ? '' : '1' })}
          pressed={query.park === '1'}
        >
          주차
        </FilterLink>
      </div>
      <Link
        href={withQuery('/find', state, { map: mapOpen ? '0' : '' })}
        className="text-sm font-bold text-[#4e3b3d]"
      >
        {mapOpen ? '지도 접기' : '지도 펼치기'}
      </Link>
      {mapOpen ? (
        <div className="h-52">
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
          pathname="/find"
          name="sort"
          value={sort}
          options={hospitalSorts}
          query={state}
        />
      </div>
      {items.length === 0 ? (
        <Text className="py-16 text-center">검색된 내용이 없습니다.</Text>
      ) : (
        <div className="-mx-5 border-t border-[#e6d8d2]">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/find/hospitals/${item.id}`}
              className="block border-b border-[#e6d8d2] px-5 py-3"
            >
              <p className="text-[16px] leading-6 font-medium text-[#4e3b3d]">{item.name}</p>
              <p className="mt-0.5 text-[14px] leading-5 text-[#4e3b3d]">{item.address}</p>
              <p className="mt-1 text-[13px] leading-5 text-[#8d7266]">
                진료 {item.departments.join(' · ')}
              </p>
              <p className="text-[13px] leading-5 text-[#8d7266]">
                {item.hours} · 수의사 {item.vets}명
              </p>
              <p className="mt-0.5 text-[12px] leading-4 text-[#8d7266]">
                {item.badges.join(' · ')}
              </p>
            </Link>
          ))}
        </div>
      )}
    </BoardScreen>
  );
}
