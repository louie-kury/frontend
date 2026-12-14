import Link from '@/components/ui/app-link';

export function SegmentLink({
  href,
  pressed,
  children,
}: {
  href: string;
  pressed: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={pressed ? 'page' : undefined}
      className={`flex h-10 items-center justify-center rounded-xl text-xs font-bold ${pressed ? 'bg-[#4e3b3d] text-white' : 'text-[#8d7266]'}`}
    >
      {children}
    </Link>
  );
}
