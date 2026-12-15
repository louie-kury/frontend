import Link from '@/components/ui/app-link';
import {
  findDistricts,
  findHospitals,
  findRegions,
  hospitalSorts,
  matchesRatingSearch,
} from '@/domains/find/domain/catalog';
import { EmergencyMap } from '@/components/molecules/emergency-map';
import { FilterLink } from '@/components/molecules/filter-link';
import { FindHospitalCard } from '@/components/molecules/find-hospital-card';
import { QuerySelect } from '@/components/molecules/query-select';
import { SegmentLink } from '@/components/molecules/segment-link';
import { BoardScreen } from '@/components/templates/board-screen';
import { compactQuery, withQuery, type Query } from '@/lib/query';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

const cardClass = 'rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]';

export function FindHospitals({
  query,
  bookmarkedIds = [],
}: {
  query: Query;
  bookmarkedIds?: string[];
}) {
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
  const filtering = Boolean(
    keyword || district !== '전체' || query.night === '1' || query.park === '1',
  );
  const items = findHospitals
    .filter((item) => {
      if (
        keyword &&
        !`${item.name}${item.address}`.includes(keyword) &&
        !matchesRatingSearch(item.rating, keyword)
      ) {
        return false;
      }
      if (query.night === '1' && !item.badges.includes('24시')) return false;
      if (query.park === '1' && !item.badges.some((badge) => badge.includes('주차'))) return false;
      if (district !== '전체' && !item.address.includes(district)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sort === '평점높은순') return Number(b.rating) - Number(a.rating);
      if (sort === '평점낮은순') return Number(a.rating) - Number(b.rating);
      if (sort === '찜한순') return b.likes - a.likes;
      return 0;
    });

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
      <section className={`${cardClass} flex flex-col gap-4`}>
        <form action="/find" className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#8d7266]">검색</span>
          <div className="flex gap-2">
            <input
              name="q"
              defaultValue={keyword}
              placeholder="병원 이름, 주소 또는 평점"
              aria-label="병원 이름, 주소 또는 평점"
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
            pathname="/find"
            name="region"
            value={region}
            options={findRegions}
            query={state}
          />
          <QuerySelect
            label="구·군"
            layout="field"
            pathname="/find"
            name="district"
            value={district}
            options={findDistricts}
            query={{ ...state, district }}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8d7266]">조건</span>
            {filtering ? (
              <Link
                href={withQuery('/find', state, { q: '', district: '', night: '', park: '' })}
                className="text-xs font-medium text-[#77565e]"
              >
                조건 지우기
              </Link>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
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
        </div>
      </section>
      <Link
        href={withQuery('/find', state, { map: mapOpen ? '0' : '' })}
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
          검색결과 {items.length}곳
        </Text>
        <QuerySelect
          label="정렬"
          layout="inline"
          pathname="/find"
          name="sort"
          value={sort}
          options={hospitalSorts}
          query={state}
        />
      </div>
      {items.length === 0 ? (
        <div className={`${cardClass} py-12 text-center`}>
          <Text>검색된 병원이 없습니다.</Text>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <FindHospitalCard
              key={item.id}
              hospital={item}
              saved={bookmarkedIds.includes(item.id)}
            />
          ))}
        </div>
      )}
    </BoardScreen>
  );
}
