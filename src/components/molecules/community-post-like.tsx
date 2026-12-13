'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRef, useState, useTransition } from 'react';
import { setCommunityPostLike } from '@/domains/board/interface/actions';
import { textClass } from '@/components/ui/type';

function newRequestId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  // 로컬 네트워크의 HTTP 개발 화면에서도 동일한 재시도 키를 생성한다.
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
}

export function CommunityPostLike({
  postId,
  count,
  likedByMe,
}: {
  postId: string;
  count: number;
  likedByMe: boolean | null;
}) {
  const router = useRouter();
  const { hasApiSession } = useAuth();
  const [requested, setRequested] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();
  const retryKey = useRef<string | null>(null);
  const liked = requested ?? likedByMe === true;
  const displayedCount = Math.max(0, count + Number(liked) - Number(likedByMe === true));

  function toggle() {
    if (!hasApiSession) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/community/${postId}`)}`);
      return;
    }
    const previous = requested;
    const next = !liked;
    const key = retryKey.current ?? newRequestId();
    retryKey.current = key;
    setError('');
    setRequested(next);
    startTransition(async () => {
      try {
        const result = await setCommunityPostLike(postId, next, key);
        if (result.ok) {
          retryKey.current = null;
          return;
        }
        setError(result.message);
      } catch {
        setError('좋아요 요청을 확인하지 못했습니다. 다시 시도해 주세요.');
      }
      setRequested(previous);
    });
  }

  return (
    <>
      <button
        type="button"
        aria-pressed={liked}
        disabled={pending}
        onClick={toggle}
        className={textClass({ size: 'caption', tone: liked ? 'accent' : 'muted' })}
      >
        좋아요 {displayedCount}
      </button>
      {error ? (
        <span role="alert" className={textClass({ size: 'caption', tone: 'danger' })}>
          {error}
        </span>
      ) : null}
    </>
  );
}
