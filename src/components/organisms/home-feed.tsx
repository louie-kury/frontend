import { IconImage } from '@/components/atoms/icon-image';
import { categories } from '@/components/home/home-data';
import { CategoryTile } from '@/components/molecules/category-tile';
import { PopularCaseItem } from '@/components/molecules/popular-case-item';
import { SectionHeading } from '@/components/molecules/section-heading';
import { StoryCard } from '@/components/molecules/story-card';
import type { HomeArticle, HomeFeed as HomeFeedData, HomeShare } from '@/domains/home/domain/feed';

const topicStyles = [
  'bg-[#e9dfeb] text-[#674b6b]',
  'bg-[#f5e4d2] text-[#805d3d]',
  'bg-[#eedfd9] text-[#4e3b3d]',
  'bg-[#efe7e1] text-[#7d6969]',
];

const rankStyles = ['bg-[#e9dfeb] text-[#674b6b]', 'bg-[#f5e4d2] text-[#805d3d]'];

export function HomeFeed({ feed, notice = '' }: { feed: HomeFeedData; notice?: string }) {
  const rows = [categories.slice(0, 2), categories.slice(2)];
  return (
    <div className="flex flex-col gap-8 px-6 pt-7 pb-[100px]">
      {notice ? (
        <p className="rounded-[18px] bg-[#e8d6d1] px-4 py-3 text-sm leading-5 text-[#4e3b3d]">
          {notice}
        </p>
      ) : null}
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
        <SectionHeading title="함께 나누는 상담 이야기" description="최근 공유된 상담" />
        <FeedNote
          message={feed.shareMessage}
          empty={feed.shares.length === 0}
          emptyText="아직 공유된 상담이 없습니다."
        />
        {feed.shares.slice(0, 4).map((share, index) => (
          <StoryCard key={share.id} {...shareCard(share, index)} />
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading title="지금 핫한 궁금증" description="궁금증 게시판에서 반응이 많은 글" />
        <FeedNote
          message={feed.questionMessage}
          empty={feed.questions.length === 0 && !feed.questionMessage}
          emptyText="아직 올라온 궁금증이 없습니다."
        />
        {feed.questions.length > 0 ? (
          <div className="flex flex-col gap-4 rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9] p-4">
            {feed.questions.map((item, index) => (
              <PopularCaseItem key={item.id} {...questionItem(item, index)} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="flex flex-col gap-4">
        <SectionHeading title="수의사 칼럼" description="수의사가 남긴 칼럼" />
        <FeedNote
          message={feed.columnMessage}
          empty={feed.columns.length === 0 && !feed.columnMessage}
          emptyText="아직 수의사 칼럼이 없습니다."
        />
        {feed.columns.map((item, index) => (
          <StoryCard key={item.id} {...columnCard(item, index)} />
        ))}
      </section>

      <p className="text-[11px] leading-[18px] text-[#7d6969]">
        상담 공유는 보호자의 동의를 바탕으로 합니다.
        <br />
        다른 아이의 사례는 진료나 진단을 대신하지 않아요.
      </p>
    </div>
  );
}

function FeedNote({
  message,
  empty,
  emptyText,
}: {
  message: string;
  empty: boolean;
  emptyText: string;
}) {
  const text = message || (empty ? emptyText : '');
  if (!text) return null;
  return <p className="text-xs leading-[18px] text-[#7d6969]">{text}</p>;
}

function shareCard(share: HomeShare, index: number) {
  return {
    name: '보호자',
    time: [share.at, share.date].filter(Boolean).join(' · '),
    topic: share.symptom,
    topicClassName: topicStyles[index % topicStyles.length],
    photo: '/home/pet-poodle.png',
    title: [share.symptom, share.method].filter(Boolean),
    body: [share.note || '공유에 동의한 상담 요약입니다.'],
    reaction: share.method,
  };
}

function questionItem(item: HomeArticle, index: number) {
  return {
    rank: String(index + 1).padStart(2, '0'),
    rankClassName: rankStyles[index % rankStyles.length],
    title: [item.title],
    meta: item.meta,
    href: `/community/${item.id}`,
  };
}

function columnCard(item: HomeArticle, index: number) {
  return {
    name: '수의사 칼럼',
    time: item.at,
    topic: '칼럼',
    topicClassName: topicStyles[index % topicStyles.length],
    photo: '/home/vet-hanbom.png',
    title: [item.title],
    body: [item.body || item.meta],
    reaction: item.meta,
    href: `/community/${item.id}`,
  };
}
