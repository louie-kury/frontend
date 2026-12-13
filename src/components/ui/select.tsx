'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { AuthIcon } from '@/components/auth/auth-icon';

function Select(props: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectValue(props: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

function SelectTrigger({
  className = '',
  bare = false,
  marked = false,
  density = 'default',
  variant = 'default',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  bare?: boolean;
  marked?: boolean;
  density?: 'default' | 'compact';
  variant?: 'default' | 'consult';
}) {
  const box =
    variant === 'consult'
      ? 'h-11 w-full rounded-[13px] border border-line/30 bg-sand px-3 font-medium shadow-none data-placeholder:font-normal'
      : bare
        ? 'h-full rounded-none border-0 bg-transparent px-3'
        : density === 'compact'
          ? 'h-11 w-full rounded-[13px] border border-[#e6d8d2] bg-white px-3 font-medium data-placeholder:font-normal'
          : marked
            ? 'h-14 w-full rounded-xl border border-[#4e3b3d] bg-[#f7e7db] px-3.5'
            : 'h-14 w-full rounded-xl border border-[#e6d8d2] bg-white px-3.5';
  const iconSize = variant === 'consult' ? 14 : density === 'compact' ? 16 : 24;
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={`flex ${box} min-w-0 items-center justify-between gap-2 text-left font-sans text-base text-ink outline-none data-placeholder:text-mute ${className}`}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <SelectPrimitive.Icon className="shrink-0">
        <AuthIcon name="chevron-down" width={iconSize} height={iconSize} alt="" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className = '',
  density = 'default',
  variant = 'default',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & {
  density?: 'default' | 'compact';
  variant?: 'default' | 'consult';
}) {
  const shell =
    variant === 'consult'
      ? 'rounded-[13px] border border-line/30 bg-white shadow-none'
      : density === 'compact'
        ? 'rounded-[13px] border border-[#e6d8d2] bg-white shadow-none'
        : 'rounded-xl border border-[#e6d8d2] bg-white shadow-sm';
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position="popper"
        sideOffset={6}
        className={`z-50 max-h-72 w-(--radix-select-trigger-width) overflow-hidden ${shell} ${className}`}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({
  className = '',
  density = 'default',
  variant = 'default',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & {
  density?: 'default' | 'compact';
  variant?: 'default' | 'consult';
}) {
  const tone =
    variant === 'consult'
      ? 'h-10 rounded-[10px] bg-transparent py-0 font-medium data-highlighted:bg-sand data-[state=checked]:bg-sand data-[state=checked]:font-medium'
      : density === 'compact'
        ? 'h-10 rounded-[10px] py-0 font-medium data-highlighted:bg-[#f7e7db] data-[state=checked]:bg-[#f7e7db] data-[state=checked]:font-medium'
        : 'rounded-lg py-2.5 data-highlighted:bg-[#f7e7db] data-[state=checked]:bg-[#f6d1ab] data-[state=checked]:font-medium';
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={`relative flex cursor-pointer items-center pr-8 pl-3 font-sans text-base text-ink outline-none ${tone} ${className}`}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2">
        <AuthIcon name="check" width={16} height={16} alt="" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
