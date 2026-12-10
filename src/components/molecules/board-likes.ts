'use client';

import { useSyncExternalStore } from 'react';

const empty: Record<string, true> = {};
let liked: Record<string, true> = empty;
const listeners = new Set<() => void>();

function emit(next: Record<string, true>) {
  liked = next;
  listeners.forEach((listener) => listener());
}

export function subscribeBoardLikes(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function boardLikeSnapshot() {
  return liked;
}

export function toggleBoardLike(id: string) {
  const next = { ...liked };
  if (next[id]) delete next[id];
  else next[id] = true;
  emit(next);
}

export function useBoardLikes() {
  return useSyncExternalStore(subscribeBoardLikes, boardLikeSnapshot, () => empty);
}
