import Link from '@/components/ui/app-link';

export function FilterLink({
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
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${pressed ? 'border-[#4e3b3d] bg-[#4e3b3d] text-white' : 'border-[#e6d8d2] bg-white text-[#8d7266]'}`}
    >
      {children}
    </Link>
  );
}
