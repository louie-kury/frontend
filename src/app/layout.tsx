import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Noto_Sans_KR } from 'next/font/google';
import { AuthReturnMemory } from '@/components/auth/auth-return-memory';
import AuthShell from '@/components/providers/AuthShell';
import { KeyboardViewport } from '@/components/templates/keyboard-viewport';
import { NavigationVeil } from '@/components/templates/link-pending';
import { AppLoading } from '@/components/templates/route-skeleton';
import './globals.css';

const notoSansKr = Noto_Sans_KR({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  variable: '--font-noto',
});

export const metadata: Metadata = {
  title: 'PawInTalk',
  description: '작은 질문도 반가워요',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ko" className={notoSansKr.variable}>
      <body className="min-h-0 bg-[#faf6f2] font-sans text-[#4e3b3d] antialiased">
        <KeyboardViewport />
        <Suspense fallback={<AppLoading />}>
          <AuthReturnMemory />
          <AuthShell>{children}</AuthShell>
        </Suspense>
        <NavigationVeil />
      </body>
    </html>
  );
}
