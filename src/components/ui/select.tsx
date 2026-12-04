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
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & { bare?: boolean }) {
  const box = bare
    ? 'h-full rounded-none border-0 bg-transparent px-3'
    : 'h-14 w-full rounded-xl border border-[#e6d8d2] bg-white px-3.5';
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      className={`flex ${box} min-w-0 items-center justify-between gap-2 text-left text-base text-[#4e3b3d] outline-none data-placeholder:text-[#8d7266] ${className}`}
      {...props}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <SelectPrimitive.Icon className="shrink-0">
        <AuthIcon name="chevron-down" width={24} height={24} alt="" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className = '',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        position="popper"
        sideOffset={6}
        className={`z-50 max-h-72 w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-[#e6d8d2] bg-white shadow-lg ${className}`}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({
  className = '',
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={`relative flex cursor-pointer items-center rounded-lg py-2.5 pr-8 pl-3 text-sm text-[#4e3b3d] outline-none data-highlighted:bg-[#f7e7db] data-[state=checked]:font-medium ${className}`}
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
