import { IconImage } from '@/components/atoms/icon-image';
import { CategoryTile } from '@/components/molecules/category-tile';
import { HospitalCard } from '@/components/molecules/hospital-card';
import { PopularCaseItem } from '@/components/molecules/popular-case-item';
import { SectionHeading } from '@/components/molecules/section-heading';
import { StoryCard } from '@/components/molecules/story-card';
import { VetRow } from '@/components/molecules/vet-row';
import { categories, popularCases, stories, vets } from '@/components/home/home-data';

export function HomeFeed() {
  const rows = [categories.slice(0, 2), categories.slice(2)];
  return (
    <div className="flex flex-col gap-8 px-6 pt-7 pb-[100px]">
      <section className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <h2 className="text-xl leading-7 font-bold text-[#4e3b3d]">무엇이 궁금한가요?</h2>
          <div className="flex flex-col gap-3">
            {rows.map((row) => (
              <div key={row[0].label} className="flex gap-3">
                {row.map((category) => (
                  <CategoryTile key={category.label} {...category} />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-[22px] bg-[#e8d6d1] p-4">
          <IconImage src="/home/icon-heart.png" alt="" size={36} />
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-[21px] font-bold text-[#4e3b3d]">
              반려동물별 건강 이야기를 모아요
            </p>
            <p className="text-[11px] leading-[17px] text-[#7d6969]">
              상담과 건강 기록을 한곳에서 살펴보세요
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="함께 나누는 상담 이야기"
          description="최근 공유된 이야기 · 화면 예시"
        />
        {stories.map((story) => (
          <StoryCard key={story.name} {...story} />
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="많이 살펴본 상담 사례"
          description="관심 주제별로 모아봤어요 · 예시 순위"
        />
        <div className="flex flex-col gap-4 rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9] p-4">
          {popularCases.map((item) => (
            <PopularCaseItem key={item.rank} {...item} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="함께 알아보는 병원과 수의사"
          description="병원·인물·인기 정보는 모두 화면 예시입니다"
        />
        <HospitalCard />
        <div className="flex flex-col gap-[18px] rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9] p-4">
          {vets.map((vet) => (
            <VetRow key={vet.name} {...vet} />
          ))}
        </div>
      </section>

      <p className="text-[11px] leading-[18px] text-[#7d6969]">
        상담 공유는 보호자의 동의를 바탕으로 합니다.
        <br />
        다른 아이의 사례는 진료나 진단을 대신하지 않아요.
      </p>
    </div>
  );
}
