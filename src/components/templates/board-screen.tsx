import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultNav } from '@/components/molecules/consult-nav';
import { BottomTabBar } from '@/components/organisms/bottom-tab-bar';
import { ScreenFooter, ScreenFrame, ScreenScroll } from '@/components/ui/screen';

export function BoardScreen({
  title,
  backHref = '/my',
  notice,
  bar,
  action,
  footer,
  float,
  tabPath,
  children,
}: {
  title: string;
  backHref?: string;
  notice?: string;
  bar?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  float?: ReactNode;
  tabPath?: string;
  children: ReactNode;
}) {
  return (
    <ScreenFrame>
      <ConsultNav
        title={title}
        action={action}
        back={
          <Link
            href={backHref}
            aria-label="뒤로가기"
            className="flex size-11 items-center justify-center"
          >
            <ConsultIcon name="icon-chevron-left.svg" />
          </Link>
        }
      />
      {bar ? <div className="flex shrink-0 flex-col gap-2 px-5 pb-2">{bar}</div> : null}
      <ScreenScroll className={`gap-3 px-5 pt-1 ${footer ? 'pb-4' : float ? 'pb-44' : 'pb-28'}`}>
        {notice ? (
          <p className="rounded-xl border border-[#e6d8d2] bg-[#f7e7db] px-3 py-2 text-center text-[13px] leading-5 text-[#4e3b3d]">
            {notice}
          </p>
        ) : null}
        {children}
      </ScreenScroll>
      {footer ? <ScreenFooter className="bg-[#faf6f2] pt-2 pb-24">{footer}</ScreenFooter> : null}
      {float}
      <BottomTabBar pathname={tabPath} />
    </ScreenFrame>
  );
}
