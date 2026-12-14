import Link from '@/components/ui/app-link';
import { PetIcon } from '@/components/atoms/pet-icon';

const floatClass =
  'pointer-events-auto absolute right-5 bottom-[7.75rem] z-20 flex size-11 items-center justify-center rounded-full bg-[#4e3b3d] text-white shadow-[0_4px_10px_-6px_rgba(78,59,61,0.35)] disabled:bg-[#cfc4c0]';

export function FloatingWrite({
  href,
  label,
  type = 'link',
  form,
  disabled = false,
  onClick,
}: {
  href?: string;
  label: string;
  type?: 'link' | 'button' | 'submit';
  form?: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  const icon = <PetIcon name="pencil" className="size-5 brightness-0 invert" />;
  if (type === 'button' || type === 'submit') {
    return (
      <button
        type={type === 'submit' ? 'submit' : 'button'}
        form={form}
        disabled={disabled}
        onClick={onClick}
        aria-label={label}
        className={floatClass}
      >
        {icon}
      </button>
    );
  }
  return (
    <Link href={href ?? '/community/new'} aria-label={label} className={floatClass}>
      {icon}
    </Link>
  );
}
