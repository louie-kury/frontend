'use client';

import type { ReactNode, WheelEvent } from 'react';

type CollapseOnWheelProps = {
  enabled: boolean;
  onCollapse: () => void;
  className?: string;
  children: ReactNode;
};

export function CollapseOnWheel({
  enabled,
  onCollapse,
  className,
  children,
}: CollapseOnWheelProps) {
  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    if (!enabled || event.deltaY < 16 || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) {
      return;
    }
    onCollapse();
  }

  return (
    <div className={className} onWheel={handleWheel}>
      {children}
    </div>
  );
}
