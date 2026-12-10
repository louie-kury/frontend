import type { ReactNode } from 'react';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { UserProfileButton } from '@/components/molecules/user-profile-button';
import { Heading, type UiTone } from '@/components/ui/type';

export function ConsultNav({
  title,
  back,
  action,
  className = '',
  titleTone = 'ink',
}: {
  title: string;
  back: ReactNode;
  action?: ReactNode;
  className?: string;
  titleTone?: UiTone;
}) {
  return (
    <header
      className={`grid h-14 shrink-0 items-center px-4 transition-colors duration-300 ${action ? 'grid-cols-[2.75rem_minmax(0,1fr)_auto]' : 'grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]'} ${className}`}
    >
      <div className="flex items-center justify-center">{back}</div>
      <Heading as="h1" tone={titleTone}>
        {title}
      </Heading>
      {action ?? <UserProfileButton />}
    </header>
  );
}

export function ConsultBackButton({
  intent,
  label = '뒤로가기',
}: {
  intent: string;
  label?: string;
}) {
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      aria-label={label}
      className="flex size-11 items-center justify-center"
    >
      <ConsultIcon name="icon-chevron-left.svg" />
    </button>
  );
}
