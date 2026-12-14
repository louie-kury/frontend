import Link from '@/components/ui/app-link';
import { IconImage } from '@/components/atoms/icon-image';

type TabButtonProps = {
  label: string;
  icon: string;
  selected?: boolean;
  href?: string;
};

export function TabButton({ label, icon, selected = false, href }: TabButtonProps) {
  const className = 'flex h-[52px] flex-1 items-center justify-center';
  const inner = (
    <span
      className={`flex size-[52px] items-center justify-center overflow-hidden rounded-[18px] ${selected ? 'bg-[#e8d6d1]' : ''}`}
    >
      <IconImage src={icon} alt="" size={40} />
    </span>
  );
  if (href) {
    return (
      <Link
        href={href}
        aria-label={label}
        aria-current={selected ? 'page' : undefined}
        className={className}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={selected ? 'page' : undefined}
      className={className}
    >
      {inner}
    </button>
  );
}
