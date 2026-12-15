import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultNav } from '@/components/molecules/consult-nav';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { ScreenFooter, ScreenFrame, ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyScreen({
  title,
  backHref = '/my',
  back,
  lead,
  notice,
  footer,
  float,
  children,
}: {
  title: string;
  backHref?: string;
  back?: ReactNode;
  lead?: string;
  notice?: string;
  footer?: ReactNode;
  float?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ScreenFrame className="text-[#4e3b3d]">
      <ConsultNav
        title={title}
        back={
          back ?? (
            <Link
              href={backHref}
              aria-label="뒤로가기"
              className="flex size-11 items-center justify-center"
            >
              <ConsultIcon name="icon-chevron-left.svg" />
            </Link>
          )
        }
      />
      <ScreenScroll
        className={`gap-5 px-5 pt-3 [&>*]:shrink-0 ${footer ? 'pb-4' : float ? 'pb-44' : 'pb-28'}`}
      >
        {lead ? (
          <Text size="caption" tone="muted" className="px-1">
            {lead}
          </Text>
        ) : null}
        {notice ? (
          <Text
            size="caption"
            className="rounded-2xl bg-[#f3ebe7] px-3.5 py-3 text-center"
            tone="brand"
          >
            {notice}
          </Text>
        ) : null}
        {children}
      </ScreenScroll>
      {footer ? <ScreenFooter className="bg-[#faf6f2] pt-2 pb-24">{footer}</ScreenFooter> : null}
      {float}
      <BottomTabBar />
    </ScreenFrame>
  );
}
