'use client';

import { useEffect, useRef, useState } from 'react';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { Text } from '@/components/ui/type';

const extensions: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

function mimeOf(file: File) {
  const declared = file.type.split(';', 1)[0]?.trim().toLowerCase() ?? '';
  const normalized = declared === 'image/jpg' ? 'image/jpeg' : declared;
  if (normalized === 'image/jpeg' || normalized === 'image/png' || normalized === 'image/webp') {
    return normalized;
  }
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return extensions[extension] ?? '';
}

export function PetPhotoField({
  preview,
  mediaId,
  onChange,
  onUploading,
}: {
  preview: string;
  mediaId: string;
  onChange: (next: { mediaId: string; preview: string }) => void;
  onUploading: (uploading: boolean) => void;
}) {
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const localPreview = useRef('');

  useEffect(() => {
    return () => {
      if (localPreview.current) URL.revokeObjectURL(localPreview.current);
    };
  }, []);

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    const mime = mimeOf(file);
    if (!mime || file.size > 10 * 1024 * 1024) {
      setError('JPG, PNG, WEBP 형식의 10MB 이하 사진을 선택해 주세요.');
      return;
    }
    const local = URL.createObjectURL(file);
    if (localPreview.current) URL.revokeObjectURL(localPreview.current);
    localPreview.current = local;
    setUploading(true);
    onUploading(true);
    setError('');
    onChange({ mediaId, preview: local });
    const data = new FormData();
    data.set('file', new File([file], file.name, { type: mime }));
    data.set('usage', 'PET_PROFILE');
    const uploaded = await uploadMediaFile(data);
    setUploading(false);
    onUploading(false);
    if (!uploaded.ok) {
      setError(uploaded.message);
      return;
    }
    onChange({ mediaId: uploaded.mediaId, preview: local });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#f3ebe6] text-xs text-[#8d7266]">
          {preview ? (
            // The preview is the photo just chosen on this device, or the saved profile.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            '미리보기'
          )}
        </span>
        <label className="flex min-w-0 flex-col gap-1 text-sm text-[#4e3b3d]">
          <span className="font-medium">{uploading ? '올리는 중' : '사진 선택'}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            disabled={uploading}
            onChange={(event) => {
              void onPhoto(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
        </label>
      </div>
      <Text size="caption" tone="muted">
        JPG, PNG, WEBP · 10MB 이하
      </Text>
      <input type="hidden" name="profileMediaId" value={mediaId} />
      {error ? (
        <Text size="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </div>
  );
}
