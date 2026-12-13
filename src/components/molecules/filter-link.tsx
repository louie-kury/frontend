import Link from 'next/link';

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
      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${pressed ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#8d7266]'}`}
    >
      {children}
    </Link>
  );
}
