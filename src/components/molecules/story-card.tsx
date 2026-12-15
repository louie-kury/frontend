import { Avatar } from '@/components/atoms/avatar';
import { TopicChip } from '@/components/atoms/topic-chip';
import Link from '@/components/ui/app-link';

type StoryCardProps = {
  name: string;
  time: string;
  topic: string;
  topicClassName: string;
  photo: string;
  title: readonly string[];
  body: readonly string[];
  reaction: string;
  href?: string;
};

export function StoryCard({
  name,
  time,
  topic,
  topicClassName,
  photo,
  title,
  body,
  reaction,
  href,
}: StoryCardProps) {
  const card = (
    <article className="flex w-full flex-col gap-3 rounded-[22px] border border-[#e6d8d2] bg-[#fffcf9] p-4">
      <div className="flex items-center gap-2.5">
        <Avatar src={photo} alt="" size={36} roundedClassName="rounded-[18px]" />
        <div className="min-w-0 flex-1">
          <p className="text-xs leading-[18px] font-medium text-[#4e3b3d]">{name}</p>
          <p className="text-[10px] leading-[15px] text-[#7d6969]">{time}</p>
        </div>
        <TopicChip className={topicClassName}>{topic}</TopicChip>
      </div>
      <h3 className="text-base leading-6 font-bold text-[#4e3b3d]">
        {title.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h3>
      <p className="text-xs leading-[19px] text-[#7d6969]">
        {body.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </p>
      <div className="flex items-center gap-2.5 text-[#7d6969]">
        <p className="flex-1 text-[11px] leading-[17px]">{reaction}</p>
        <p className="text-[10px] leading-[15px] whitespace-nowrap">공유 동의한 상담</p>
      </div>
    </article>
  );
  if (!href) return card;
  return (
    <Link href={href} className="block">
      {card}
    </Link>
  );
}
