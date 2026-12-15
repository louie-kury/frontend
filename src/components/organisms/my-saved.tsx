import Link from '@/components/ui/app-link';
import { savedHospitals, savedVets } from '@/domains/my/domain/catalog';
import { QuerySelect } from '@/components/molecules/query-select';
import { SegmentLink } from '@/components/molecules/segment-link';
import { MyScreen } from '@/components/templates/my-screen';
import { compactQuery, withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

const vetSorts = ['최신등록 순', '별점 높은 순', '별점 낮은 순'] as const;
const hospitalSorts = ['최신등록 순', '찜 많은 순', '찜 적은 순'] as const;

export function MySaved({ tab, sort }: { tab: 'vet' | 'hospital'; sort: string }) {
  const sorts = tab === 'vet' ? vetSorts : hospitalSorts;
  const current = (sorts as readonly string[]).includes(sort) ? sort : sorts[0];
  const vets = current === '별점 낮은 순' ? [...savedVets].reverse() : savedVets;
  const query = compactQuery({ tab, sort: current });
  return (
    <MyScreen title="찜한 수의사/병원 관리" lead="저장해 둔 수의사와 병원을 다시 엽니다.">
      <SegmentedControl label="찜 목록" columns={2}>
        <SegmentLink
          href={withQuery('/my/saved', {}, { tab: 'vet', sort: '최신등록 순' })}
          pressed={tab === 'vet'}
        >
          수의사
        </SegmentLink>
        <SegmentLink
          href={withQuery('/my/saved', {}, { tab: 'hospital', sort: '최신등록 순' })}
          pressed={tab === 'hospital'}
        >
          병원
        </SegmentLink>
      </SegmentedControl>
      <div className="flex justify-end">
        <QuerySelect
          label="정렬"
          pathname="/my/saved"
          name="sort"
          value={current}
          options={sorts}
          query={query}
        />
      </div>
      {tab === 'vet'
        ? vets.map((vet) => (
            <Link key={vet.id} href="/my/saved/vet">
              <Section tone="white" className="flex gap-3 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={vet.photo} alt="" className="size-16 rounded-2xl object-cover" />
                <div className="min-w-0">
                  <Text weight="bold">{vet.name}</Text>
                  <Text size="caption" tone="muted">
                    {vet.role} · {vet.clinic}
                  </Text>
                  <Text size="caption">
                    {vet.rating} · {vet.reviews}
                  </Text>
                  <Text size="caption" tone="muted">
                    {vet.address}
                  </Text>
                  <Text size="caption">{vet.tags.slice(0, 2).join(' · ')}</Text>
                </div>
              </Section>
            </Link>
          ))
        : savedHospitals.map((hospital) => (
            <Link key={hospital.id} href="/my/saved/hospital">
              <Section tone="white" className="flex flex-col gap-1 p-4">
                <Text weight="bold">{hospital.name}</Text>
                <Text size="caption" tone="muted">
                  {hospital.address}
                </Text>
                <Text size="caption">
                  {hospital.vets} · 찜 {hospital.likes}
                </Text>
                <Text size="caption">{hospital.tags.join(' · ')}</Text>
              </Section>
            </Link>
          ))}
    </MyScreen>
  );
}
