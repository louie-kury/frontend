'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Avatar } from '@/components/atoms/avatar';
import { SoftButton } from '@/components/atoms/soft-button';
import { pets, type PetTheme } from '@/components/home/home-data';
import { CollapsedPetCard } from '@/components/molecules/collapsed-pet-card';
import { RecentChat } from '@/components/molecules/recent-chat';
import { BrandHeader } from '@/components/organisms/brand-header';

type PetCarouselProps = {
  items?: PetTheme[];
  activeId: string;
  collapsed: boolean;
  onActiveChange: (id: string) => void;
  onCollapse: () => void;
  onExpand: () => void;
  onVerticalScroll: (delta: number) => void;
  mode?: 'home' | 'consult';
  expandLabel?: string;
  collapseLabel?: string;
};

type DragState = {
  id: number;
  x: number;
  y: number;
  lastY: number;
  dx: number;
  axis: 'x' | 'y' | null;
  paused: boolean;
  at: number;
};

const COLLAPSED_PANEL_HEIGHT = 96;
const DESKTOP_PANEL_HEIGHT = 524;
const AUTO_DWELL_MS = 4500;
const AUTO_PAUSE_MS = 6000;

const CONSULT_PANEL_HEIGHT = 248;

export function PetCarousel({
  items,
  activeId,
  collapsed,
  onActiveChange,
  onCollapse,
  onExpand,
  onVerticalScroll,
  mode = 'home',
  expandLabel = 'OPEN',
  collapseLabel = 'CLOSE',
}: PetCarouselProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const indexRef = useRef(0);
  const displayRef = useRef(0);
  const timerRef = useRef(0);
  const armRef = useRef<(delay: number) => void>(() => {});
  const [width, setWidth] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [showContent, setShowContent] = useState(true);
  const [panelHeight, setPanelHeight] = useState(DESKTOP_PANEL_HEIGHT);
  const [trackedCollapsed, setTrackedCollapsed] = useState(collapsed);
  const [slideEase, setSlideEase] = useState(true);
  const roster = items && items.length > 0 ? items : pets;
  const index = Math.max(
    0,
    roster.findIndex((pet) => pet.id === activeId),
  );
  const [displayIndex, setDisplayIndex] = useState(index);
  const active = roster[index];
  const slides = [...roster, roster[0]];
  const visible = slides[displayIndex] ?? active;

  if (collapsed !== trackedCollapsed) {
    setTrackedCollapsed(collapsed);
    if (mode === 'consult') {
      setShowContent(true);
    } else {
      const reduce =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setShowContent(reduce);
    }
  }

  useEffect(() => {
    if (showContent) {
      return;
    }
    const timer = window.setTimeout(() => setShowContent(true), 450);
    return () => window.clearTimeout(timer);
  }, [showContent, collapsed]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) {
      return;
    }
    const column = section.parentElement;
    const measure = () => {
      if (mode === 'consult') {
        setPanelHeight(collapsed ? COLLAPSED_PANEL_HEIGHT : CONSULT_PANEL_HEIGHT);
        return;
      }
      if (collapsed) {
        setPanelHeight(COLLAPSED_PANEL_HEIGHT);
        return;
      }
      const header = section.firstElementChild?.firstElementChild;
      const headerHeight = header instanceof HTMLElement ? header.offsetHeight : 0;
      const next = Math.max(
        COLLAPSED_PANEL_HEIGHT,
        (column?.clientHeight ?? section.clientHeight) - headerHeight - 16,
      );
      setPanelHeight((current) => (current === next ? current : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (column) {
      observer.observe(column);
    }
    return () => observer.disconnect();
  }, [collapsed, mode, showContent]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    if (displayIndex !== roster.length) {
      return;
    }
    let timer = 0;
    const snap = () => {
      if (drag.current) {
        timer = window.setTimeout(snap, 80);
        return;
      }
      if (displayRef.current !== roster.length) {
        return;
      }
      displayRef.current = 0;
      setSlideEase(false);
      setDisplayIndex(0);
    };
    timer = window.setTimeout(snap, 320);
    return () => window.clearTimeout(timer);
  }, [displayIndex]);

  useEffect(() => {
    if (slideEase) {
      return;
    }
    let second = 0;
    const first = window.requestAnimationFrame(() => {
      second = window.requestAnimationFrame(() => setSlideEase(true));
    });
    return () => {
      window.cancelAnimationFrame(first);
      window.cancelAnimationFrame(second);
    };
  }, [slideEase]);

  useEffect(() => {
    if (mode === 'consult') {
      return;
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => window.clearTimeout(timerRef.current);
    const arm = (delay: number) => {
      stop();
      if (media.matches) {
        return;
      }
      timerRef.current = window.setTimeout(() => {
        if (drag.current?.axis === 'x') {
          arm(AUTO_PAUSE_MS);
          return;
        }
        const current = indexRef.current;
        setSlideEase(true);
        if (current >= roster.length - 1) {
          displayRef.current = roster.length;
          setDisplayIndex(roster.length);
          onActiveChange(roster[0].id);
        } else {
          const next = current + 1;
          displayRef.current = next;
          setDisplayIndex(next);
          onActiveChange(roster[next].id);
        }
        arm(AUTO_DWELL_MS + 320);
      }, delay);
    };
    armRef.current = arm;
    const sync = () => {
      if (media.matches) {
        stop();
        return;
      }
      arm(AUTO_DWELL_MS);
    };
    sync();
    media.addEventListener('change', sync);
    return () => {
      stop();
      media.removeEventListener('change', sync);
    };
  }, [mode, onActiveChange, roster]);

  useEffect(() => {
    const node = frame.current;
    if (!node) {
      return;
    }
    const update = () => setWidth(node.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [collapsed]);

  function moveTo(next: number) {
    displayRef.current = next;
    setSlideEase(true);
    setDisplayIndex(next);
    onActiveChange(roster[next >= roster.length ? 0 : next].id);
  }

  function finishDrag(event?: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || (event && event.pointerId !== start.id)) {
      return;
    }
    drag.current = null;
    if (event) {
      event.currentTarget.style.touchAction = '';
    }
    if (start.axis !== 'x') {
      setDragging(false);
      setDragX(0);
      return;
    }
    suppressClick.current = true;
    const elapsed = performance.now() - start.at;
    const distance = Math.abs(start.dx);
    const flicked = distance >= 24 && elapsed < 280;
    if (distance >= 48 || flicked) {
      const current = displayRef.current;
      if (start.dx < 0) {
        if (current >= roster.length) {
          displayRef.current = 1;
          setSlideEase(false);
          setDisplayIndex(0);
          window.requestAnimationFrame(() => {
            if (displayRef.current !== 1) {
              return;
            }
            moveTo(1);
          });
        } else {
          moveTo(current >= roster.length - 1 ? roster.length : current + 1);
        }
      } else if (current > 0) {
        moveTo(current >= roster.length ? roster.length - 1 : current - 1);
      }
    }
    armRef.current(AUTO_PAUSE_MS);
    setDragX(0);
    setDragging(false);
  }

  function choosePet(id: string) {
    const next = roster.findIndex((pet) => pet.id === id);
    if (next < 0) {
      return;
    }
    displayRef.current = next;
    setSlideEase(true);
    setDisplayIndex(next);
    onActiveChange(id);
    armRef.current(AUTO_PAUSE_MS);
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    const target = event.target;
    if (target instanceof Element && target.closest('button, a')) {
      return;
    }
    if (event.pointerType === 'mouse') {
      event.preventDefault();
    }
    if (drag.current && drag.current.id !== event.pointerId) {
      finishDrag();
    }
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastY: event.clientY,
      dx: 0,
      axis: null,
      paused: false,
      at: performance.now(),
    };
    setWidth(event.currentTarget.clientWidth);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The pointer can already be gone on a very fast tap.
    }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start) {
      return;
    }
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.axis) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
        return;
      }
      start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (start.axis === 'y') {
      if (collapsed && event.pointerType === 'touch' && dy > 48) {
        drag.current = null;
        onExpand();
        return;
      }
      const panel = event.currentTarget;
      const overflow = panel.scrollHeight - panel.clientHeight;
      const atBottom = overflow <= 1 || panel.scrollTop >= overflow - 1;
      if (!atBottom) {
        return;
      }
      if (event.pointerType === 'touch') {
        onVerticalScroll(start.lastY - event.clientY);
        start.lastY = event.clientY;
      }
      if (dy < -48) {
        drag.current = null;
        onCollapse();
      }
      return;
    }
    if (event.pointerType !== 'touch') {
      event.preventDefault();
    }
    event.currentTarget.style.touchAction = 'none';
    window.getSelection()?.removeAllRanges();
    if (!start.paused) {
      start.paused = true;
      window.clearTimeout(timerRef.current);
    }
    if (event.isTrusted) {
      try {
        if (!event.currentTarget.hasPointerCapture(start.id)) {
          event.currentTarget.setPointerCapture(start.id);
        }
      } catch {
        // A synthetic pointer has no active id to capture.
      }
    }
    start.dx = dx;
    const atStart = displayRef.current <= 0 && dx > 0;
    setDragging(true);
    setDragX(atStart ? dx * 0.3 : dx);
  }

  const trackStyle: CSSProperties = {
    transform: `translate3d(${-displayIndex * width + dragX}px, 0, 0)`,
    transition: dragging || !slideEase ? 'none' : 'transform 320ms ease',
  };

  return (
    <section
      ref={sectionRef}
      className={`relative z-10 w-full overflow-hidden rounded-b-[28px] shadow-[0_12px_28px_-10px_rgba(42,36,34,0.38)] ${visible.background} ${mode === 'consult' || collapsed ? 'shrink-0' : 'min-h-0 flex-1'}`}
    >
      <div className="overflow-hidden rounded-b-[28px] pt-4">
        {mode === 'home' ? <BrandHeader /> : null}
        <div
          ref={frame}
          className={`profile-swipe relative touch-pan-y transition-[height] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${collapsed ? 'overflow-hidden' : 'scrollbar-none overflow-y-auto overscroll-y-contain'}`}
          style={{ height: panelHeight }}
          onWheel={(event) => {
            if (collapsed) {
              return;
            }
            const panel = event.currentTarget;
            const overflow = panel.scrollHeight - panel.clientHeight;
            const atBottom = overflow <= 1 || panel.scrollTop >= overflow - 1;
            if (!atBottom || event.deltaY <= 0) {
              event.stopPropagation();
            }
          }}
          onTransitionEnd={(event) => {
            if (event.propertyName !== 'height' || event.target !== event.currentTarget) {
              return;
            }
            setShowContent(true);
          }}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          onClickCapture={(event) => {
            const target = event.target;
            if (target instanceof Element && target.closest('button, a')) {
              suppressClick.current = false;
              return;
            }
            if (!suppressClick.current) {
              return;
            }
            suppressClick.current = false;
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          {showContent ? (
            collapsed ? (
              <PetTrack style={trackStyle} className="pb-4">
                {slides.map((pet, slide) => (
                  <CollapsedPetCard
                    key={slide === roster.length ? `${pet.id}-loop` : pet.id}
                    pet={pet}
                    onExpand={onExpand}
                    expandLabel={expandLabel}
                  />
                ))}
              </PetTrack>
            ) : (
              <PetTrack style={trackStyle} className="min-h-full">
                {slides.map((pet, slide) => (
                  <ExpandedPetSlide
                    key={slide === roster.length ? `${pet.id}-loop` : pet.id}
                    pet={pet}
                    roster={roster}
                    activeId={activeId}
                    onCollapse={onCollapse}
                    onSelect={choosePet}
                    collapseLabel={collapseLabel}
                    showRecent={mode === 'home'}
                  />
                ))}
              </PetTrack>
            )
          ) : (
            <ProfileSkeleton collapsed={collapsed} />
          )}
          {collapsed && showContent && mode === 'home' ? (
            <PullDownHint onExpand={onExpand} />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function PullDownHint({ onExpand }: { onExpand: () => void }) {
  return (
    <button
      type="button"
      aria-label="OPEN"
      onClick={onExpand}
      className="pull-down-hint absolute inset-x-0 bottom-3 z-10 flex justify-center"
    >
      <span className="h-1 w-9 rounded-full bg-white/80" />
    </button>
  );
}

function ProfileSkeleton({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div className="flex h-16 items-center gap-3 px-6" aria-hidden="true">
        <div className="size-11 rounded-full bg-white/25" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="h-4 w-16 rounded-full bg-white/25" />
          <div className="h-3 w-28 rounded-full bg-white/15" />
        </div>
        <div className="h-11 w-[72px] rounded-xl bg-white/20" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-6 pt-4 pb-6" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="h-4 min-w-0 flex-1 rounded-full bg-white/20" />
        <div className="h-8 w-[72px] rounded-[10px] bg-white/20" />
      </div>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="h-8 w-40 rounded-lg bg-white/25" />
          <div className="h-8 w-52 rounded-lg bg-white/25" />
          <div className="h-4 w-36 rounded-full bg-white/15" />
        </div>
        <div className="size-20 shrink-0 rounded-full bg-white/25" />
      </div>
      <div className="h-[220px] rounded-[22px] bg-white/12" />
      <div className="mx-auto h-1.5 w-10 rounded-full bg-white/30" />
    </div>
  );
}

function PetTrack({
  style,
  className = '',
  onTransitionEnd,
  children,
}: {
  style: CSSProperties;
  className?: string;
  onTransitionEnd?: (event: React.TransitionEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  return (
    <div className={`flex w-full ${className}`} style={style} onTransitionEnd={onTransitionEnd}>
      {children}
    </div>
  );
}

function ExpandedPetSlide({
  pet,
  roster,
  activeId,
  onCollapse,
  onSelect,
  collapseLabel,
  showRecent,
}: {
  pet: PetTheme;
  roster: PetTheme[];
  activeId: string;
  onCollapse: () => void;
  onSelect: (id: string) => void;
  collapseLabel: string;
  showRecent: boolean;
}) {
  return (
    <article
      className={`flex min-h-full w-full shrink-0 flex-col gap-5 px-6 pt-4 pb-6 ${pet.background}`}
    >
      <div className="flex flex-col gap-3">
        <div
          className={`sticky top-0 z-10 -mx-6 flex items-center gap-3 px-6 py-1 ${pet.background}`}
        >
          <p className="min-w-0 flex-1 text-[13px] leading-5 font-medium text-white">{pet.meta}</p>
          <SoftButton onClick={onCollapse}>{collapseLabel}</SoftButton>
        </div>
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1 text-white">
            <h1 className="text-[28px] leading-10 font-bold">
              {pet.greeting[0]}
              <br />
              {pet.greeting[1]}
            </h1>
            <p className={`mt-2 text-sm leading-[1.45] ${pet.captionClassName}`}>{pet.caption}</p>
          </div>
          <Avatar src={pet.photo} alt={pet.photoAlt} size={80} />
        </div>
      </div>
      {showRecent ? <RecentChat pet={pet} /> : null}
      <div className="flex h-6 items-center justify-center gap-1">
        {roster.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={`${item.name} 프로필`}
            aria-current={item.id === activeId ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className="flex h-6 w-7 items-center justify-center"
          >
            <span
              className={
                item.id === activeId
                  ? 'h-1.5 w-[18px] rounded-[3px] bg-white'
                  : 'size-1.5 rounded-[3px] bg-white/38'
              }
            />
          </button>
        ))}
      </div>
    </article>
  );
}
