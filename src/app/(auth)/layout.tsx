import { DesktopStage } from '@/components/templates/desktop-stage';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <DesktopStage>{children}</DesktopStage>;
}
