import { Suspense } from 'react';
import { DesktopStage } from '@/components/templates/desktop-stage';

export default function MyLayout({ children }: { children: React.ReactNode }) {
  return (
    <DesktopStage>
      <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>{children}</Suspense>
    </DesktopStage>
  );
}
