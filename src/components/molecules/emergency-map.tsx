'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import Image from 'next/image';
import Link from '@/components/ui/app-link';
import { ConsultIcon } from '@/components/atoms/consult-icon';

const TILE = 256;
const MIN_ZOOM = 12;
const MAX_ZOOM = 18;

export type MapPoint = { lat: number; lng: number };

export function EmergencyMap({
  lat,
  lng,
  name,
  user,
  onOpen = () => undefined,
  center,
  onPinMove,
  onPinCommit,
}: {
  lat: number;
  lng: number;
  name: string;
  user: MapPoint | null;
  onOpen?: () => void;
  center?: MapPoint;
  onPinMove?: (point: MapPoint) => void;
  onPinCommit?: (point: MapPoint) => void;
}) {
  const focus = center ? { ...center, zoom: 16 } : fitMap({ lat, lng }, user);
  return (
    <div className="relative h-full min-h-[240px] overflow-hidden rounded-2xl bg-[#e7deda]">
      <MapStage
        focus={focus}
        pin={{ lat, lng }}
        zoom={focus.zoom}
        name={name}
        user={user}
        onPinMove={onPinMove}
        onPinCommit={onPinCommit}
      />
      <button
        type="button"
        onClick={onOpen}
        className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-xs leading-[18px] font-bold text-[#352c32] shadow-[0_4px_12px_rgba(53,44,50,0.16)]"
      >
        전체 지도
      </button>
    </div>
  );
}

export function FullEmergencyMap({
  lat,
  lng,
  name,
  user,
  onClose,
  center,
  onPinMove,
  onPinCommit,
}: {
  lat: number;
  lng: number;
  name: string;
  user: MapPoint | null;
  onClose: () => void;
  center?: MapPoint;
  onPinMove?: (point: MapPoint) => void;
  onPinCommit?: (point: MapPoint) => void;
}) {
  const focus = center ? { ...center, zoom: 16 } : fitMap({ lat, lng }, user);
  const [zoom, setZoom] = useState(focus.zoom);
  const [fittedZoom, setFittedZoom] = useState(focus.zoom);
  if (focus.zoom !== fittedZoom) {
    setFittedZoom(focus.zoom);
    setZoom(focus.zoom);
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col bg-[#faf6f2]"
      role="dialog"
      aria-modal="true"
      aria-label={`${name} 전체 지도`}
    >
      <div className="flex h-14 shrink-0 items-center gap-1 bg-white px-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="지도 닫기"
          className="flex size-11 items-center justify-center"
        >
          <ConsultIcon name="icon-close.svg" />
        </button>
        <p className="min-w-0 flex-1 truncate text-sm leading-[22px] font-bold text-[#352c32]">
          {name}
        </p>
      </div>
      <div className="relative min-h-0 flex-1">
        <MapStage
          focus={focus}
          pin={{ lat, lng }}
          zoom={zoom}
          name={name}
          user={user}
          onPinMove={onPinMove}
          onPinCommit={onPinCommit}
        />
        <div className="absolute right-3 bottom-4 flex flex-col gap-2">
          <button
            type="button"
            aria-label="확대"
            disabled={zoom >= MAX_ZOOM}
            onClick={() => setZoom((value) => Math.min(MAX_ZOOM, value + 1))}
            className="flex size-11 items-center justify-center rounded-full bg-white text-xl leading-none font-bold text-[#352c32] shadow-[0_4px_12px_rgba(53,44,50,0.16)] disabled:opacity-40"
          >
            +
          </button>
          <button
            type="button"
            aria-label="축소"
            disabled={zoom <= MIN_ZOOM}
            onClick={() => setZoom((value) => Math.max(MIN_ZOOM, value - 1))}
            className="flex size-11 items-center justify-center rounded-full bg-white text-xl leading-none font-bold text-[#352c32] shadow-[0_4px_12px_rgba(53,44,50,0.16)] disabled:opacity-40"
          >
            −
          </button>
        </div>
      </div>
    </div>
  );
}

function MapStage({
  focus,
  pin,
  zoom,
  name,
  user,
  onPinMove,
  onPinCommit,
}: {
  focus: MapPoint;
  pin: MapPoint;
  zoom: number;
  name: string;
  user: MapPoint | null;
  onPinMove?: (point: MapPoint) => void;
  onPinCommit?: (point: MapPoint) => void;
}) {
  const drag = useRef<{ pointerId: number; x: number; y: number; lat: number; lng: number } | null>(
    null,
  );
  const tiles = tilesAround(focus.lat, focus.lng, zoom);
  const pinOffset = pointOffset(focus.lat, focus.lng, pin.lat, pin.lng, zoom);
  const userOffset = user ? pointOffset(focus.lat, focus.lng, user.lat, user.lng, zoom) : null;
  const adjustable = Boolean(onPinMove || onPinCommit);

  function shifted(event: ReactPointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || event.pointerId !== start.pointerId) {
      return null;
    }
    const origin = project(start.lat, start.lng, zoom);
    return clampPoint(
      unproject(origin.x + event.clientX - start.x, origin.y + event.clientY - start.y, zoom),
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden" role="img" aria-label={`${name} 위치 지도`}>
      <div className="absolute top-1/2 left-1/2">
        {tiles.map((tile) => (
          <Image
            key={`${zoom}-${tile.x}-${tile.y}`}
            src={`https://tile.openstreetmap.org/${zoom}/${tile.x}/${tile.y}.png`}
            alt=""
            width={TILE}
            height={TILE}
            unoptimized
            draggable={false}
            className="absolute max-w-none"
            style={{ left: tile.left, top: tile.top }}
          />
        ))}
      </div>
      {userOffset ? (
        <span
          className="absolute z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#3b82c4]"
          style={{
            left: `calc(50% + ${userOffset.left}px)`,
            top: `calc(50% + ${userOffset.top}px)`,
          }}
          aria-label="내 위치"
        />
      ) : null}
      <div
        role={adjustable ? 'button' : undefined}
        tabIndex={adjustable ? 0 : undefined}
        aria-label={adjustable ? '위치 핀, 끌어서 조정' : undefined}
        onPointerDown={
          adjustable
            ? (event) => {
                event.preventDefault();
                drag.current = {
                  pointerId: event.pointerId,
                  x: event.clientX,
                  y: event.clientY,
                  lat: pin.lat,
                  lng: pin.lng,
                };
                try {
                  event.currentTarget.setPointerCapture(event.pointerId);
                } catch {
                  // A synthetic pointer has no active id to capture.
                }
              }
            : undefined
        }
        onPointerMove={
          adjustable
            ? (event) => {
                const next = shifted(event);
                if (next) {
                  onPinMove?.(next);
                }
              }
            : undefined
        }
        onPointerUp={
          adjustable
            ? (event) => {
                const next = shifted(event);
                drag.current = null;
                if (next) {
                  onPinCommit?.(next);
                }
              }
            : undefined
        }
        className={
          adjustable
            ? 'absolute z-10 -translate-x-1/2 -translate-y-full cursor-grab touch-none active:cursor-grabbing'
            : 'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full'
        }
        style={{ left: `calc(50% + ${pinOffset.left}px)`, top: `calc(50% + ${pinOffset.top}px)` }}
      >
        <ConsultIcon name="map-pin.svg" alt="" />
      </div>
      <Link
        href={`https://www.openstreetmap.org/?mlat=${pin.lat}&mlon=${pin.lng}#map=${zoom}/${pin.lat}/${pin.lng}`}
        target="_blank"
        aria-label={`${name} OpenStreetMap에서 보기`}
        className="absolute right-2 bottom-1.5 z-10 rounded bg-white/80 px-1.5 text-[10px] leading-4 text-[#796a70]"
      >
        © OpenStreetMap
      </Link>
    </div>
  );
}

function tilesAround(lat: number, lng: number, zoom: number) {
  const origin = project(lat, lng, zoom);
  const cols = 5;
  const rows = 5;
  const startX = Math.floor(origin.x / TILE) - Math.floor(cols / 2);
  const startY = Math.floor(origin.y / TILE) - Math.floor(rows / 2);
  const limit = 2 ** zoom;
  const tiles: { x: number; y: number; left: number; top: number }[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = startX + col;
      const y = startY + row;
      if (x < 0 || y < 0 || x >= limit || y >= limit) {
        continue;
      }
      tiles.push({ x, y, left: x * TILE - origin.x, top: y * TILE - origin.y });
    }
  }
  return tiles;
}

function pointOffset(lat: number, lng: number, userLat: number, userLng: number, zoom: number) {
  const origin = project(lat, lng, zoom);
  const point = project(userLat, userLng, zoom);
  return { left: point.x - origin.x, top: point.y - origin.y };
}

function fitMap(center: MapPoint, user: MapPoint | null) {
  if (!user) {
    return { lat: center.lat, lng: center.lng, zoom: 15 };
  }
  const mid = { lat: (center.lat + user.lat) / 2, lng: (center.lng + user.lng) / 2 };
  for (let zoom = MAX_ZOOM; zoom >= MIN_ZOOM; zoom -= 1) {
    const hospital = project(center.lat, center.lng, zoom);
    const here = project(user.lat, user.lng, zoom);
    if (Math.abs(hospital.x - here.x) < 220 && Math.abs(hospital.y - here.y) < 160) {
      return { ...mid, zoom };
    }
  }
  return { ...mid, zoom: MIN_ZOOM };
}

function unproject(x: number, y: number, zoom: number): MapPoint {
  const scale = TILE * 2 ** zoom;
  const lng = (x / scale) * 360 - 180;
  const ratio = Math.exp((0.5 - y / scale) * 4 * Math.PI);
  const sine = (ratio - 1) / (ratio + 1);
  const lat = (Math.asin(Math.min(1, Math.max(-1, sine))) * 180) / Math.PI;
  return { lat, lng };
}

function clampPoint(point: MapPoint): MapPoint {
  return {
    lat: Math.min(85, Math.max(-85, point.lat)),
    lng: Math.min(180, Math.max(-180, point.lng)),
  };
}

function project(lat: number, lng: number, zoom: number) {
  const scale = TILE * 2 ** zoom;
  const x = ((lng + 180) / 360) * scale;
  const sine = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sine) / (1 - sine)) / (4 * Math.PI)) * scale;
  return { x, y };
}
