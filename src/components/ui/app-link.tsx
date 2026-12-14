'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { LinkPending } from '@/components/templates/link-pending';

type AppLinkProps = ComponentProps<typeof NextLink>;

function pathOf(href: AppLinkProps['href']) {
  if (typeof href === 'string') return href.split(/[?#]/)[0] || '/';
  return href.pathname || '/';
}

export default function Link({ children, href, target, ...props }: AppLinkProps) {
  const showPending = target !== '_blank';
  return (
    <NextLink href={href} target={target} {...props}>
      {children}
      {showPending ? <LinkPending href={pathOf(href)} /> : null}
    </NextLink>
  );
}
