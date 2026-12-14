import { Suspense } from 'react';
import { DesktopStage } from '@/components/templates/desktop-stage';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ConsultLayout({ children }: { children: React.ReactNode }) {
  return (
    <DesktopStage>
      <Suspense fallback={<RouteSkeleton />}>{children}</Suspense>
    </DesktopStage>
  );
}
