import { RankBadge } from '@/components/atoms/rank-badge';

type PopularCaseItemProps = {
  rank: string;
  rankClassName: string;
  title: readonly string[];
  meta: string;
};

export function PopularCaseItem({ rank, rankClassName, title, meta }: PopularCaseItemProps) {
  return (
    <div className="flex items-center gap-3">
      <RankBadge className={rankClassName}>{rank}</RankBadge>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-5 font-medium text-[#4e3b3d]">
          {title.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
        <p className="mt-[5px] text-[10px] leading-[15px] text-[#7d6969]">{meta}</p>
      </div>
    </div>
  );
}
