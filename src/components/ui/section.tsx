import type { ComponentProps, ReactNode } from 'react';
import { joinClass } from '@/components/ui/cn';

const sectionClass = {
  card: 'rounded-[20px] bg-[#fffdfa]',
  white: 'rounded-[18px] bg-white',
  sheet: 'rounded-[20px] bg-white',
  panel: 'rounded-[28px] bg-white',
  soft: 'rounded-[26px] bg-[#fffdfa]',
  alert: 'rounded-2xl bg-[#f8ecec]',
  note: 'rounded-xl bg-[#f0e5e1]',
  search: 'rounded-[14px] bg-white',
  locate: 'rounded-[14px] bg-[#f0e5e1]',
  recent: 'rounded-[18px] bg-[#fffdfa]',
  cream: 'rounded-2xl bg-[#faf6f2]',
} as const;

export type SectionTone = keyof typeof sectionClass;

type SectionProps = {
  as?: 'section' | 'div';
  tone?: SectionTone;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<'div'>, 'as' | 'className' | 'children'>;

export function Section({
  as = 'section',
  tone = 'card',
  className = '',
  children,
  ...props
}: SectionProps) {
  const Tag = as;
  return (
    <Tag className={joinClass(sectionClass[tone], className)} {...props}>
      {children}
    </Tag>
  );
}
