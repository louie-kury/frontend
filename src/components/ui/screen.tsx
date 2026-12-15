import type { ComponentProps } from 'react';
import { joinClass } from '@/components/ui/cn';

export function ScreenForm({ className = '', ...props }: ComponentProps<'form'>) {
  return (
    <form className={joinClass('relative flex h-full min-h-0 flex-col', className)} {...props} />
  );
}

export function ScreenFrame({ className = '', ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={joinClass(
        'relative flex h-full min-h-0 flex-col bg-[#faf6f2] text-[#352c32]',
        className,
      )}
      {...props}
    />
  );
}

export function ScreenColumn({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={joinClass('flex h-full min-h-0 flex-col', className)} {...props} />;
}

export function ScreenScroll({ className = '', ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={joinClass(
        'flex min-h-0 flex-1 scrollbar-none flex-col overflow-y-auto overscroll-y-contain',
        className,
      )}
      {...props}
    />
  );
}

export function ScreenFooter({ className = '', ...props }: ComponentProps<'div'>) {
  return <div className={joinClass('shrink-0 px-5 pb-4', className)} {...props} />;
}
