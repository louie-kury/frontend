import { IconImage } from '@/components/atoms/icon-image';

export function BrandHeader({ tone = 'light' }: { tone?: 'light' | 'dark' }) {
  const text = tone === 'light' ? 'text-white' : 'text-[#4e3b3d]';
  const caption = tone === 'light' ? 'text-[#edf4f0]' : 'text-[#7d6969]';
  return (
    <div className="flex h-10 items-center gap-3 px-6">
      <p className={`text-[27px] leading-[1.45] font-bold whitespace-nowrap ${text}`}>ㅅㄷㅌ</p>
      <p className={`min-w-0 flex-1 text-[11px] leading-[1.45] font-medium ${caption}`}>
        작은 질문도 반가워요
      </p>
      <IconImage src="/home/icon-heart.png" alt="" size={28} />
    </div>
  );
}
