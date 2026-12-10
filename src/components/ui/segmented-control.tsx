import type { ReactNode } from 'react';
import { joinClass } from '@/components/ui/cn';

export function segmentItemClass(
  selected: boolean,
  tone: 'ink' | 'alert' = 'ink',
  layout: 'row' | 'stack' = 'row',
) {
  return joinClass(
    'flex items-center justify-center border-0 font-sans text-base font-medium shadow-none outline-none disabled:opacity-100',
    layout === 'stack' ? 'h-11 flex-col rounded-[10px]' : 'h-11 gap-1.5 rounded-[10px]',
    selected ? 'bg-white' : 'bg-transparent',
    !selected ? 'text-mute' : tone === 'alert' ? 'text-alert' : 'text-ink',
  );
}

export function SegmentedControl({
  label,
  columns,
  children,
  className = '',
  bare = false,
  tone = 'plain',
}: {
  label: string;
  columns: 2 | 3;
  children: ReactNode;
  className?: string;
  bare?: boolean;
  tone?: 'plain' | 'consult';
}) {
  const track =
    tone === 'consult'
      ? 'gap-1 rounded-[14px] bg-shell p-1'
      : bare
        ? 'gap-2'
        : joinClass('gap-1 bg-white p-1', columns === 2 ? 'rounded-[18px]' : 'rounded-2xl');
  return (
    <div
      className={joinClass(
        'grid font-sans',
        columns === 2 ? 'grid-cols-2' : 'grid-cols-3',
        track,
        className,
      )}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}
