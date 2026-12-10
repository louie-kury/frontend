import type { ComponentProps, ReactNode } from 'react';
import { joinClass } from '@/components/ui/cn';

const toneClass = {
  ink: 'text-[#4e3b3d]',
  muted: 'text-[#8d7266]',
  brand: 'text-[#77565e]',
  accent: 'text-[#c4513a]',
  danger: 'text-[#b14040]',
  success: 'text-[#38684f]',
  white: 'text-white',
  whiteMuted: 'text-white/80',
} as const;

const sizeClass = {
  title: 'text-lg leading-7',
  lead: 'text-base leading-6',
  body: 'text-sm leading-[22px]',
  caption: 'text-xs leading-[18px]',
} as const;

const weightClass = {
  regular: '',
  medium: 'font-medium',
  bold: 'font-bold',
} as const;

export type UiTone = keyof typeof toneClass;
export type UiTextSize = keyof typeof sizeClass;
export type UiWeight = keyof typeof weightClass;

type HeadingProps = {
  as?: 'h1' | 'h2';
  tone?: UiTone;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<'h2'>, 'as' | 'className' | 'children'>;

export function Heading({
  as = 'h2',
  tone = 'ink',
  className = '',
  children,
  ...props
}: HeadingProps) {
  const Tag = as;
  const layout =
    as === 'h1'
      ? 'min-w-0 flex-1 truncate text-center text-sm leading-[22px] font-medium'
      : 'text-xl leading-[30px] font-bold';
  return (
    <Tag className={joinClass(layout, toneClass[tone], className)} {...props}>
      {children}
    </Tag>
  );
}

type TextProps = {
  as?: 'p' | 'span';
  size?: UiTextSize;
  tone?: UiTone;
  weight?: UiWeight;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<'p'>, 'as' | 'className' | 'children'>;

export function textClass({
  size = 'body',
  tone = 'ink',
  weight = 'regular',
  className = '',
}: {
  size?: UiTextSize;
  tone?: UiTone;
  weight?: UiWeight;
  className?: string;
}) {
  return joinClass(sizeClass[size], toneClass[tone], weightClass[weight], className);
}

export function Text({
  as = 'p',
  size = 'body',
  tone = 'ink',
  weight = 'regular',
  className = '',
  children,
  ...props
}: TextProps) {
  const Tag = as;
  return (
    <Tag className={textClass({ size, tone, weight, className })} {...props}>
      {children}
    </Tag>
  );
}
