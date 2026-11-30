'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '@/components/atoms/avatar';
import { SoftButton } from '@/components/atoms/soft-button';
import { pets, type PetId, type PetTheme } from '@/components/home/home-data';
import { CollapsedPetCard } from '@/components/molecules/collapsed-pet-card';
import { RecentChat } from '@/components/molecules/recent-chat';
import { BrandHeader } from '@/components/organisms/brand-header';

type PetCarouselProps = {
  activeId: PetId;
  collapsed: boolean;
  onActiveChange: (id: PetId) => void;
  onCollapse: () => void;
  onExpand: () => void;
};

type DragState = {
  id: number;
  x: number;
  y: number;
  dx: number;
  axis: 'x' | 'y' | null;
  paused: boolean;
};

const COLLAPSED_PANEL_HEIGHT = 80;
const EXPANDED_PANEL_HEIGHT = 524;
const AUTO_DWELL_MS = 4500;
const AUTO_PAUSE_MS = 6000;

export function PetCarousel({
  activeId,
  collapsed,
  onActiveChange,
  onCollapse,
  onExpand,
}: PetCarouselProps) {
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const suppressClick = useRef(false);
  const indexRef = useRef(0);
  const timerRef = useRef(0);
  const armRef = useRef<(delay: number) => void>(() => {});
  const [width, setWidth] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [showContent, setShowContent] = useState(true);
  const [trackedCollapsed, setTrackedCollapsed] = useState(collapsed);
  const [slideEase, setSlideEase] = useState(true);
  const index = Math.max(
    0,
    pets.findIndex((pet) => pet.id === activeId),
  );
  const [displayIndex, setDisplayIndex] = useState(index);
  const active = pets[index];
  const slides = [...pets, pets[0]];
  const visible = slides[displayIndex] ?? active;

  if (collapsed !== trackedCollapsed) {
    setTrackedCollapsed(collapsed);
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setShowContent(reduce);
  }

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    if (displayIndex !== pets.length) {
      return;
    }
    const timer = window.setTimeout(() => {
      setSlideEase(false);
      setDisplayIndex(0);
    }, 320);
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
        if (current >= pets.length - 1) {
          setDisplayIndex(pets.length);
          onActiveChange(pets[0].id);
        } else {
          const next = current + 1;
          setDisplayIndex(next);
          onActiveChange(pets[next].id);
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
  }, [onActiveChange]);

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

  function finishDrag() {
    const start = drag.current;
    drag.current = null;
    if (!start || start.axis !== 'x') {
      setDragging(false);
      setDragX(0);
      return;
    }
    suppressClick.current = true;
    if (start.dx <= -48 && displayIndex < pets.length - 1) {
      const next = displayIndex + 1;
      setDisplayIndex(next);
      onActiveChange(pets[next].id);
    } else if (start.dx >= 48 && displayIndex > 0) {
      const next = displayIndex - 1;
      setDisplayIndex(next);
      onActiveChange(pets[next].id);
    }
    armRef.current(AUTO_PAUSE_MS);
    setDragX(0);
    setDragging(false);
  }

  function choosePet(id: PetId) {
    const next = pets.findIndex((pet) => pet.id === id);
    if (next < 0) {
      return;
    }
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
    if (target instanceof Element && !target.closest('button, a')) {
      event.preventDefault();
    }
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: 0,
      axis: null,
      paused: false,
    };
    setWidth(event.currentTarget.clientWidth);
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
      if (dy < -48) {
        drag.current = null;
        onCollapse();
      }
      return;
    }
    event.preventDefault();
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
    const atStart = displayIndex === 0 && dx > 0;
    const atEnd = displayIndex >= pets.length - 1 && dx < 0;
    setDragging(true);
    setDragX(atStart || atEnd ? dx * 0.3 : dx);
  }

  const trackStyle: CSSProperties = {
    transform: `translate3d(${-displayIndex * width + dragX}px, 0, 0)`,
    transition: dragging || !slideEase ? 'none' : 'transform 320ms ease',
  };

  return (
    <section
      className={`relative z-10 w-full shrink-0 rounded-b-[28px] shadow-[0_12px_28px_-10px_rgba(42,36,34,0.38)] ${visible.background}`}
    >
      <div className="overflow-hidden rounded-b-[28px] pt-4">
        <BrandHeader />
        <div
          ref={frame}
          className="profile-swipe touch-none overflow-hidden transition-[height] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ height: collapsed ? COLLAPSED_PANEL_HEIGHT : EXPANDED_PANEL_HEIGHT }}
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
                    key={slide === pets.length ? `${pet.id}-loop` : pet.id}
                    pet={pet}
                    onExpand={onExpand}
                  />
                ))}
              </PetTrack>
            ) : (
              <PetTrack style={trackStyle}>
                {slides.map((pet, slide) => (
                  <ExpandedPetSlide
                    key={slide === pets.length ? `${pet.id}-loop` : pet.id}
                    pet={pet}
                    activeId={activeId}
                    onCollapse={onCollapse}
                    onSelect={choosePet}
                  />
                ))}
              </PetTrack>
            )
          ) : (
            <ProfileSkeleton collapsed={collapsed} />
          )}
        </div>
      </div>
    </section>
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
  activeId,
  onCollapse,
  onSelect,
}: {
  pet: PetTheme;
  activeId: PetId;
  onCollapse: () => void;
  onSelect: (id: PetId) => void;
}) {
  return (
    <article className={`flex w-full shrink-0 flex-col gap-5 px-6 pt-4 pb-6 ${pet.background}`}>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 text-[13px] leading-5 font-medium text-white">{pet.meta}</p>
          <SoftButton onClick={onCollapse}>닫아두기</SoftButton>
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
      <RecentChat pet={pet} />
      <div className="flex h-6 items-center justify-center gap-1">
        {pets.map((item) => (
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
