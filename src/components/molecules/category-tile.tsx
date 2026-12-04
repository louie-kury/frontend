import { IconImage } from '@/components/atoms/icon-image';

type CategoryTileProps = {
  label: string;
  icon: string;
  className: string;
};

export function CategoryTile({ label, icon, className }: CategoryTileProps) {
  return (
    <button
      type="button"
      className={`flex h-[72px] min-w-0 flex-1 items-center gap-2 rounded-[20px] px-3 text-left ${className}`}
    >
      <IconImage src={icon} alt="" size={44} />
      <span className="text-sm leading-[1.45] font-medium text-[#77565e]">{label}</span>
    </button>
  );
}
