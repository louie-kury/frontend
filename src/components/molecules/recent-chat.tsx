'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconImage } from '@/components/atoms/icon-image';
import type { PetTheme } from '@/components/home/home-data';
import { useAuth } from '@/components/providers/AuthProvider';

const LOOP_MS = 12000;

function sample(time: number, stops: Array<[number, number]>) {
  const ratio = time / LOOP_MS;
  if (ratio <= stops[0][0]) {
    return stops[0][1];
  }
  for (let index = 1; index < stops.length; index += 1) {
    const [end, endValue] = stops[index];
    const [start, startValue] = stops[index - 1];
    if (ratio <= end) {
      const span = end - start;
      const progress = span === 0 ? 1 : (ratio - start) / span;
      return startValue + (endValue - startValue) * progress;
    }
  }
  return stops[stops.length - 1][1];
}

function characterOpacity(time: number, index: number, delayMs: number, stepMs: number) {
  const start = delayMs + index * stepMs;
  if (time < start) {
    return 0;
  }
  if (time > start + stepMs) {
    return 1;
  }
  return (time - start) / stepMs;
}

function TypedLine({
  text,
  time,
  delayMs,
  stepMs,
  className,
}: {
  text: string;
  time: number;
  delayMs: number;
  stepMs: number;
  className: string;
}) {
  return (
    <p className={className}>
      {Array.from(text).map((character, index) => (
        <span
          key={`${character}-${index}`}
          style={{ opacity: characterOpacity(time, index, delayMs, stepMs) }}
        >
          {character}
        </span>
      ))}
    </p>
  );
}

function GuardianBubble({
  pet,
  time,
  style,
}: {
  pet: PetTheme;
  time: number;
  style: { opacity: number; transform: string };
}) {
  const delay = pet.mode === 'live' ? 200 : 3000;
  const step = pet.mode === 'live' ? 94.7 : pet.id === 'nabi' ? 105.9 : 100;
  return (
    <div
      className={`absolute left-[26px] w-[274px] max-w-[calc(100%-36px)] ${pet.mode === 'example' ? 'top-[30px]' : 'top-0'}`}
      style={style}
    >
      <div
        className={`relative rounded-tl-[16px] rounded-tr-[5px] rounded-br-[16px] rounded-bl-[16px] px-3.5 py-3 ${pet.guardianBubble}`}
      >
        <TypedLine
          text={pet.guardianText}
          time={time}
          delayMs={delay}
          stepMs={step}
          className={`text-[13px] leading-5 break-keep ${pet.guardianTextClassName}`}
        />
        {/* SVG root size is 9×12. Keep those dimensions and do not stretch the asset. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={pet.guardianTail}
          alt=""
          width={9}
          height={12}
          draggable={false}
          className="absolute top-2 left-[calc(100%-1px)]"
        />
      </div>
    </div>
  );
}

function VetBubble({
  pet,
  time,
  style,
}: {
  pet: PetTheme;
  time: number;
  style: { opacity: number; transform: string };
}) {
  const delay = pet.mode === 'live' ? 3100 : 7250;
  const step = pet.mode === 'live' ? 71 : pet.id === 'nabi' ? 71 : 66.7;
  return (
    <div
      className={`absolute left-2 flex w-[294px] max-w-[calc(100%-12px)] flex-col gap-1.5 ${pet.mode === 'example' ? 'top-5' : 'top-[52px]'}`}
      style={style}
    >
      <p className={`text-[11px] leading-[17px] font-medium ${pet.vetLabelClassName}`}>수의사</p>
      <div className="relative rounded-tl-[5px] rounded-tr-[16px] rounded-br-[16px] rounded-bl-[16px] bg-[#fafaf6] px-3.5 py-3">
        {pet.vetText.map((line, lineIndex) => (
          <TypedLine
            key={line}
            text={line}
            time={time}
            delayMs={delay + lineIndex * line.length * step}
            stepMs={step}
            className="text-[13px] leading-5 break-keep text-[#203832]"
          />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/bubble-tail-left.svg"
          alt=""
          width={9}
          height={12}
          draggable={false}
          className="absolute top-2 -left-2"
        />
      </div>
    </div>
  );
}

export function RecentChat({ pet }: { pet: PetTheme }) {
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const [time, setTime] = useState(0);
  const [motionEnabled, setMotionEnabled] = useState(true);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setMotionEnabled(!media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!motionEnabled) {
      return;
    }
    let frame = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (now - last > 50) {
        last = now;
        setTime((now - start) % LOOP_MS);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [motionEnabled]);

  const clock = motionEnabled ? time : pet.mode === 'live' ? LOOP_MS - 1 : 0;
  const guardian =
    pet.mode === 'live'
      ? {
          opacity: sample(clock, [
            [0, 0],
            [0.015, 1],
            [1, 1],
          ]),
          transform: `translateY(${sample(clock, [
            [0, 6],
            [0.0167, 0],
            [1, 0],
          ])}px)`,
        }
      : {
          opacity: sample(clock, [
            [0, 0],
            [0.2333, 0],
            [0.25, 1],
            [0.5333, 1],
            [0.5625, 0],
            [1, 0],
          ]),
          transform: `translateY(${sample(clock, [
            [0, 0],
            [0.5333, 0],
            [0.5625, -140],
            [1, -140],
          ])}px)`,
        };
  const vet = {
    opacity: sample(
      clock,
      pet.mode === 'live'
        ? [
            [0, 0],
            [0.2333, 0],
            [0.2542, 1],
            [1, 1],
          ]
        : [
            [0, 0],
            [0.5792, 0],
            [0.6, 1],
            [1, 1],
          ],
    ),
    transform: `translateY(${sample(
      clock,
      pet.mode === 'live'
        ? [
            [0, 8],
            [0.2333, 8],
            [0.2542, 0],
            [1, 0],
          ]
        : [
            [0, 14],
            [0.5792, 14],
            [0.6, 0],
            [1, 0],
          ],
    )}px)`,
  };
  const emptyOpacity =
    pet.mode === 'example'
      ? sample(clock, [
          [0, 1],
          [0.2083, 1],
          [0.2333, 0],
          [1, 0],
        ])
      : 0;
  const badgeOpacity =
    pet.mode === 'example'
      ? sample(clock, [
          [0, 0],
          [0.2333, 0],
          [0.25, 1],
          [1, 1],
        ])
      : 0;

  return (
    <div
      className={`flex w-full flex-col gap-3 rounded-[22px] border border-solid p-4 ${pet.panel} ${pet.panelBorder}`}
    >
      <div className="flex items-center gap-3">
        <IconImage src="/home/icon-chat.png" alt="" size={32} />
        <p className={`flex-1 text-sm leading-5 font-medium ${pet.titleClassName}`}>
          {pet.recentTitle}
        </p>
        {pet.mode === 'example' ? (
          <span
            className="rounded-lg bg-[#674b6b] px-2 py-[3px] text-[10px] leading-[14px] font-medium text-[#dce8d4]"
            style={{ opacity: badgeOpacity, background: pet.id === 'dubu' ? '#f4b576' : '#674b6b' }}
          >
            대화 예시
          </span>
        ) : null}
      </div>
      <div className="relative h-[140px] w-full overflow-hidden">
        {pet.mode === 'example' ? (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2"
            style={{
              opacity: emptyOpacity,
              transform: `translateY(${emptyOpacity === 0 ? -8 : 0}px)`,
            }}
          >
            <IconImage src="/home/icon-chat.png" alt="" size={28} />
            <p className="text-center text-[13px] leading-5 font-medium text-white">
              최근 상담내역이 없습니다.
            </p>
            <p className={`text-center text-[11px] leading-[18px] ${pet.emptyCaptionClassName}`}>
              잠시 후 상담 예시를 보여드릴게요.
            </p>
          </div>
        ) : null}
        <GuardianBubble pet={pet} time={clock} style={guardian} />
        <VetBubble pet={pet} time={clock} style={vet} />
      </div>
      <button
        type="button"
        onClick={() => {
          if (!isLoggedIn) {
            router.push('/login');
          }
        }}
        className={`flex h-9 w-full items-center justify-center text-sm leading-[21px] font-bold ${pet.actionClassName}`}
      >
        수의사와 이야기하기
      </button>
    </div>
  );
}
