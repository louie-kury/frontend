import { IconImage } from '@/components/atoms/icon-image';

type TabButtonProps = {
  label: string;
  icon: string;
  selected?: boolean;
};

export function TabButton({ label, icon, selected = false }: TabButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={selected ? 'page' : undefined}
      className="flex h-[52px] flex-1 items-center justify-center"
    >
      <span
        className={`flex size-[52px] items-center justify-center overflow-hidden rounded-[18px] ${selected ? 'bg-[#e8d6d1]' : ''}`}
      >
        <IconImage src={icon} alt="" size={40} />
      </span>
    </button>
  );
}
