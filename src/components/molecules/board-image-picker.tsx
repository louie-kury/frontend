'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, X } from 'lucide-react';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { myLabelClass } from '@/components/atoms/my-field';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { Text } from '@/components/ui/type';

const maxCount = 5;
const maxBytes = 10 * 1024 * 1024;
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);

type PickedImage = {
  id: string;
  url: string;
  name: string;
  file?: File;
};

export function BoardImagePicker({
  initialImages,
  onUploading,
}: { initialImages?: string[]; onUploading?: (busy: boolean) => void } = {}) {
  const initial = (initialImages ?? [])
    .filter((url) => url.startsWith('/api/media/'))
    .map((url, index) => ({
      id: url.slice('/api/media/'.length),
      url,
      name: `기존 사진 ${index + 1}`,
    }));
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemsRef = useRef<PickedImage[]>([]);
  const [items, setItems] = useState<PickedImage[]>(initial);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    itemsRef.current = items;
    const input = inputRef.current;
    if (!input || initialImages) return;
    const data = new DataTransfer();
    items.forEach((item) => {
      if (item.file) data.items.add(item.file);
    });
    input.files = data.files;
  }, [items, initialImages]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, []);

  async function add(list: FileList | null) {
    const files = [...(list ?? [])];
    if (files.length === 0 || busy) return;
    setBusy(true);
    onUploading?.(true);
    try {
      const room = maxCount - itemsRef.current.length;
      const next: PickedImage[] = [];
      let skipped = '';
      for (const file of files) {
        if (next.length >= room) {
          skipped = 'JPG·PNG·WEBP만, 장당 10MB 이하로 최대 5장까지 올릴 수 있어요.';
          break;
        }
        if (!allowed.has(file.type) || file.size > maxBytes) {
          skipped = 'JPG·PNG·WEBP만, 장당 10MB 이하로 최대 5장까지 올릴 수 있어요.';
          continue;
        }
        const data = new FormData();
        data.set('file', file);
        data.set('usage', 'POST_ATTACHMENT');
        const uploaded = await uploadMediaFile(data);
        if (!uploaded.ok) {
          skipped = uploaded.message;
          continue;
        }
        next.push({ id: uploaded.mediaId, url: URL.createObjectURL(file), name: file.name, file });
      }
      if (next.length > 0) setItems((current) => [...current, ...next]);
      setNotice(skipped);
    } catch {
      setNotice('사진을 업로드하지 못했습니다. 다시 시도해 주세요.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
      setBusy(false);
      onUploading?.(false);
    }
  }

  function remove(id: string) {
    setItems((current) => {
      const gone = current.find((item) => item.id === id);
      if (gone?.file) URL.revokeObjectURL(gone.url);
      return current.filter((item) => item.id !== id);
    });
    setNotice('');
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className={myLabelClass}>첨부 이미지</span>
        <Text size="caption" tone="muted">
          {items.length}/{maxCount}
        </Text>
      </div>
      {items.length === 0 ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-[#e6d8d2] bg-[#faf6f2] px-4 py-4 text-left"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#4e3b3d]">
            <Camera size={22} />
          </span>
          <span className="min-w-0">
            <Text weight="medium">사진 올리기</Text>
            <Text size="caption" tone="muted">
              JPG·PNG·WEBP · 최대 5장 · 10MB
            </Text>
          </span>
        </button>
      ) : (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item.id}
              className="relative size-20 overflow-hidden rounded-2xl bg-[#f6f0eb]"
            >
              {/* The preview is a local file chosen on this device. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.name} className="size-full object-cover" />
              <button
                type="button"
                aria-label={`${item.name} 삭제`}
                onClick={() => remove(item.id)}
                className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-[#4e3b3d] text-white"
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {items.length < maxCount ? (
            <button
              type="button"
              aria-label="사진 추가"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="flex size-20 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-[#e6d8d2] bg-[#faf6f2]"
            >
              <ConsultIcon name="icon-plus.svg" />
              <Text size="caption" tone="muted">
                추가
              </Text>
            </button>
          ) : null}
        </div>
      )}
      {busy && <Text size="caption">사진 업로드 중…</Text>}
      {initialImages &&
        (initial.length !== items.length ||
          items.some((item, i) => item.id !== initial[i]?.id)) && (
          <input type="hidden" name="mediaChanged" value="1" />
        )}
      {notice ? (
        <Text size="caption" tone="danger">
          {notice}
        </Text>
      ) : null}
      {items.map((item) => (
        <input key={item.id} type="hidden" name="mediaIds" value={item.id} />
      ))}
      <input
        ref={inputRef}
        type="file"
        disabled={busy}
        name={initialImages ? undefined : 'images'}
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        onChange={(event) => {
          void add(event.target.files);
        }}
      />
    </div>
  );
}
