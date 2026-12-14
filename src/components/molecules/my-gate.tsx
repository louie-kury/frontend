'use client';

import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { useAuth } from '@/components/providers/AuthProvider';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Text } from '@/components/ui/type';

export function MyGate({ children }: { children: ReactNode }) {
  const { isLoggedIn } = useAuth();
  if (!isLoggedIn) {
    return (
      <MyScreen title="마이페이지" backHref="/">
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-2 py-16 text-center">
          <Text weight="bold">해당 서비스는 로그인 후 이용하실 수 있습니다.</Text>
          <Text size="caption" tone="muted">
            로그인 후 내역을 확인해주세요.
          </Text>
          <Link href="/login" className={`${myPrimaryClass} mt-3`}>
            로그인
          </Link>
        </div>
      </MyScreen>
    );
  }
  return children;
}
