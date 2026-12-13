'use client';

import { forwardRef, useEffect, useRef, type ReactNode } from 'react';

type CollapseOnScrollProps = {
  enabled: boolean;
  onCollapse: () => void;
  className?: string;
  children: ReactNode;
};

export const CollapseOnScroll = forwardRef<HTMLDivElement, CollapseOnScrollProps>(
  function CollapseOnScroll({ enabled, onCollapse, className, children }, ref) {
    const lastScrollTop = useRef(0);
    const nodeRef = useRef<HTMLDivElement>(null);

    function setNode(node: HTMLDivElement | null) {
      nodeRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
        return;
      }
      if (ref) {
        ref.current = node;
      }
    }

    useEffect(() => {
      if (!enabled) {
        return;
      }
      lastScrollTop.current = nodeRef.current?.scrollTop ?? lastScrollTop.current;
    }, [enabled]);

    return (
      <div
        ref={setNode}
        className={className}
        style={{ WebkitOverflowScrolling: 'touch' }}
        onScroll={(event) => {
          const top = event.currentTarget.scrollTop;
          if (enabled && top > lastScrollTop.current) {
            onCollapse();
          }
          lastScrollTop.current = top;
        }}
      >
        {children}
      </div>
    );
  },
);
