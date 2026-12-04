import type { ReactNode } from 'react';

type HomeColumnProps = {
  className?: string;
  children: ReactNode;
};

export function HomeColumn({ className = '', children }: HomeColumnProps) {
  return (
    <div className={['home-column relative', className].filter(Boolean).join(' ')}>{children}</div>
  );
}
