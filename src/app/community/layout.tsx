import { Suspense } from 'react';
import { CommunityRouteSkeleton } from '@/components/organisms/community-skeletons';
import { DesktopStage } from '@/components/templates/desktop-stage';

export default function CommunityLayout({ children }: { children: React.ReactNode }) {
  return (
    <DesktopStage>
      <Suspense fallback={<CommunityRouteSkeleton />}>{children}</Suspense>
    </DesktopStage>
  );
}
