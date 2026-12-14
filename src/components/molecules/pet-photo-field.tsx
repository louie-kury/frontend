'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { inspectMediaFile } from '@/domains/media/domain/policy';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { Text } from '@/components/ui/type';

export function PetPhotoField({
  preview,
  onChange,
  onUploading,
}: {
  preview: string;
  onChange: (next: { mediaId: string; preview: string }) => void;
  onUploading: (uploading: boolean) => void;
}) {
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [pendingPreview, setPendingPreview] = useState('');
  const displayedPhoto = pendingPreview || preview;
  const inputRef = useRef<HTMLInputElement>(null);
  const localPreview = useRef('');

  useEffect(() => {
    return () => {
      if (localPreview.current) URL.revokeObjectURL(localPreview.current);
    };
  }, []);

  function choosePhoto() {
    if (!uploading) inputRef.current?.click();
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    const checked = inspectMediaFile('PET_PROFILE', file);
    if (!checked.ok) {
      setError(checked.message);
      return;
    }
    const local = URL.createObjectURL(file);
    setUploading(true);
    onUploading(true);
    setError('');
    setPendingPreview(local);
    let retained = false;
    try {
      const data = new FormData();
      data.set('file', new File([file], file.name, { type: checked.mime }));
      data.set('usage', 'PET_PROFILE');
      const uploaded = await uploadMediaFile(data);
      if (!uploaded.ok) {
        setError(uploaded.message);
        return;
      }
      if (localPreview.current) URL.revokeObjectURL(localPreview.current);
      localPreview.current = local;
      retained = true;
      onChange({ mediaId: uploaded.mediaId, preview: local });
    } catch {
      setError('사진을 올리지 못했습니다. 다시 시도해 주세요.');
    } finally {
      if (!retained) URL.revokeObjectURL(local);
      setPendingPreview('');
      setUploading(false);
      onUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {displayedPhoto ? (
        <div className="flex flex-col items-center gap-4 rounded-[22px] bg-white px-6 py-6 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <div className="relative size-40">
            {/* The preview is the photo just chosen on this device, or the saved profile. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayedPhoto}
              alt="선택한 반려동물 사진"
              className="size-40 rounded-[28px] object-cover"
            />
            {uploading ? (
              <span className="absolute inset-0 grid place-items-center rounded-[28px] bg-[#4e3b3d]/50 text-sm font-bold text-white">
                올리는 중
              </span>
            ) : null}
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={choosePhoto}
            className="rounded-full bg-[#f7e7db] px-4 py-2 text-sm font-bold text-[#4e3b3d] disabled:text-[#8d7266]"
          >
            {uploading ? '올리는 중' : '다른 사진 선택'}
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={() => {
              if (localPreview.current) URL.revokeObjectURL(localPreview.current);
              localPreview.current = '';
              setError('');
              onChange({ mediaId: '', preview: '' });
            }}
            className="text-sm font-medium text-[#4e3b3d] disabled:text-[#8d7266]"
          >
            사진 제거
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={choosePhoto}
          className="flex w-full flex-col items-center gap-3 rounded-[22px] border border-dashed border-[#e6d8d2] bg-white px-6 py-8 text-center shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-[#f7e7db] text-[#4e3b3d]">
            <Camera size={28} strokeWidth={1.75} aria-hidden />
          </span>
          <span className="text-base font-bold text-[#4e3b3d]">사진 등록</span>
          <span className="text-sm leading-5 text-[#8d7266]">
            앨범에서 반려동물 사진을 한 장 선택해 주세요.
          </span>
          <span className="rounded-full bg-[#4e3b3d] px-4 py-2 text-sm font-bold text-white">
            사진 선택
          </span>
        </button>
      )}
      <Text size="caption" tone="muted" className="text-center">
        JPG, PNG, WEBP · 10MB 이하 · 없어도 등록할 수 있어요
      </Text>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="sr-only"
        disabled={uploading}
        onChange={(event) => {
          void onPhoto(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {error ? (
        <Text size="caption" tone="danger" className="text-center">
          {error}
        </Text>
      ) : null}
    </div>
  );
}
