import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { Text } from '@/components/ui/type';

export function MyMenuGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {title ? (
        <Text as="p" size="caption" weight="bold" tone="muted" className="px-1">
          {title}
        </Text>
      ) : null}
      <div className="overflow-hidden rounded-[22px] border border-[#eadfd9] bg-white">
        {children}
      </div>
    </section>
  );
}

export function MyMenuLink({
  href,
  label,
  tone = 'ink',
}: {
  href: string;
  label: string;
  tone?: 'ink' | 'danger';
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between border-b border-[#f3ebe7] px-4 py-3.5 last:border-b-0"
    >
      <Text as="span" weight="medium" tone={tone}>
        {label}
      </Text>
      <ConsultIcon name="icon-chevron-right.svg" alt="" />
    </Link>
  );
}
