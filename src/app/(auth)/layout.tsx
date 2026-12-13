import { SignedInRedirect } from '@/components/auth/signed-in-redirect';
import { DesktopStage } from '@/components/templates/desktop-stage';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <DesktopStage>
      <SignedInRedirect />
      {children}
    </DesktopStage>
  );
}
