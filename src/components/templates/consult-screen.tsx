import type { ReactNode } from 'react';
import { ConsultNav } from '@/components/molecules/consult-nav';
import { ScreenFrame } from '@/components/ui/screen';

export function ConsultScreen({
  title,
  back,
  children,
}: {
  title: string;
  back: ReactNode;
  children: ReactNode;
}) {
  return (
    <ScreenFrame>
      <ConsultNav title={title} back={back} />
      {children}
    </ScreenFrame>
  );
}
