import type { MediaRegistryPort } from '@/domains/media/application/port';
import { inspectMediaFile, type MediaUsage } from '@/domains/media/domain/policy';

export type MediaUploadInput = {
  usage: MediaUsage;
  filename: string;
  contentType: string;
  body: Uint8Array;
  accessToken: string;
};

export async function uploadMedia(registry: MediaRegistryPort, input: MediaUploadInput) {
  const checked = inspectMediaFile(input.usage, {
    name: input.filename,
    type: input.contentType,
    size: input.body.byteLength,
  });
  if (!checked.ok) {
    return checked;
  }
  const filename = fileName(input.filename, checked.mime);
  const idempotencyKey = crypto.randomUUID();
  if (input.usage === 'MEMBER_PROFILE' || input.usage === 'PET_PROFILE') {
    return registry.uploadFile({
      usage: input.usage,
      filename,
      contentType: checked.mime,
      body: input.body,
      accessToken: input.accessToken,
      idempotencyKey,
    });
  }
  const opened = await registry.openUpload({
    usage: input.usage,
    filename,
    contentType: checked.mime,
    size: input.body.byteLength,
    accessToken: input.accessToken,
    idempotencyKey,
  });
  if (!opened.ok) {
    return opened;
  }
  if (opened.uploadUrl) {
    const sent = await fetch(opened.uploadUrl, {
      method: opened.method || 'PUT',
      headers: opened.headers,
      body: new Blob([copyBytes(input.body)]),
    }).catch(() => null);
    if (!sent?.ok) {
      return { ok: false as const, message: 'S3에 파일을 올리지 못했습니다.' };
    }
  }
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const completed = await registry.completeUpload({
      uploadId: opened.uploadId,
      accessToken: input.accessToken,
    });
    if (completed.ok) {
      return { ok: true as const, mediaId: completed.mediaId, key: opened.uploadId };
    }
    if (!completed.pending) {
      return completed;
    }
    await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
  }
  return { ok: false as const, message: '미디어 서버가 올린 파일을 아직 확인하지 못했습니다.' };
}

function copyBytes(bytes: Uint8Array) {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

function fileName(filename: string, mime: string) {
  const extension =
    mime === 'image/png'
      ? 'png'
      : mime === 'image/webp'
        ? 'webp'
        : mime === 'video/mp4'
          ? 'mp4'
          : 'jpg';
  const current = filename.split('.').pop()?.toLowerCase() ?? '';
  if (current === extension || (extension === 'jpg' && current === 'jpeg')) {
    return filename;
  }
  const base = filename.replace(/\.[^.]+$/, '').trim() || 'image';
  return `${base}.${extension}`;
}
