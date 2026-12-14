import type { MediaRegistryPort } from '@/domains/media/application/port';
import { matchApiUrl } from '@/config/apiuri';
import { springFetch } from '@/lib/fetchClients';

type StartedUpload = {
  uploadId?: string;
  method?: string;
  uploadUrl?: string | null;
  headers?: Record<string, string>;
};

type CompletedMedia = { mediaId?: string; fileUrl?: string };

function auth(token: string, extra?: Record<string, string>) {
  return { headers: { Authorization: `Bearer ${token}`, ...extra } };
}

async function openUpload(input: Parameters<MediaRegistryPort['openUpload']>[0]) {
  const response = await springFetch.post<StartedUpload>(
    matchApiUrl.media.uploads,
    {
      usage: input.usage,
      fileName: input.filename,
      contentType: input.contentType,
      fileSize: input.size,
    },
    auth(input.accessToken, { 'Idempotency-Key': input.idempotencyKey }),
  );
  const uploadId = response.data?.uploadId ?? '';
  if (!response.success || !uploadId) {
    return {
      ok: false as const,
      message: response.message || '미디어 서버에 등록하지 못했습니다.',
    };
  }
  const headers = Object.fromEntries(
    Object.entries(response.data?.headers ?? {}).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
  return {
    ok: true as const,
    uploadId,
    method: response.data?.method || 'PUT',
    uploadUrl: response.data?.uploadUrl || null,
    headers,
  };
}

async function uploadFile(input: Parameters<MediaRegistryPort['uploadFile']>[0]) {
  const form = new FormData();
  form.append('usage', input.usage);
  form.append(
    'file',
    new Blob([copyBytes(input.body)], { type: input.contentType }),
    input.filename,
  );
  const response = await springFetch.post<CompletedMedia>(
    matchApiUrl.media.media,
    form,
    auth(input.accessToken, { 'Idempotency-Key': input.idempotencyKey }),
  );
  const mediaId = response.data?.mediaId ?? '';
  if (!response.success || !mediaId) {
    return {
      ok: false as const,
      message: response.message || '미디어 서버에 등록하지 못했습니다.',
    };
  }
  return { ok: true as const, mediaId, key: mediaId };
}

async function completeUpload(input: Parameters<MediaRegistryPort['completeUpload']>[0]) {
  const response = await springFetch.post<CompletedMedia>(
    matchApiUrl.media.uploadComplete(input.uploadId),
    undefined,
    auth(input.accessToken),
  );
  const mediaId = response.data?.mediaId ?? '';
  if (response.success && mediaId) {
    return { ok: true as const, mediaId };
  }
  const pending = response.success || response.code === 'DIRECT_UPLOAD_NOT_READY';
  return {
    ok: false as const,
    pending,
    message: response.message || '미디어 서버가 올린 파일을 확인하지 못했습니다.',
  };
}

export const springMediaRegistry: MediaRegistryPort = { openUpload, completeUpload, uploadFile };

function copyBytes(bytes: Uint8Array) {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type AttachmentRow = { targetUuid?: string; mediaId?: string; sortOrder?: number };
type MediaFile = { objectKey?: string; contentType?: string };

export async function attachPostMedia(accessToken: string, postId: string, mediaIds: string[]) {
  const response = await springFetch.post<{ count?: number }>(
    matchApiUrl.media.attachments,
    { targetType: 'POST', targetUuid: postId, mediaIds },
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!response.success) {
    return {
      ok: false as const,
      message: response.message || '이미지를 글에 연결하지 못했습니다.',
    };
  }
  return { ok: true as const };
}

export async function listPostMedia(postIds: string[]) {
  const grouped = new Map<string, string[]>();
  const ids = postIds.filter((id) => uuid.test(id));
  if (!ids.length) return grouped;
  const response = await springFetch.get<AttachmentRow[]>(matchApiUrl.media.attachments, {
    params: { targetType: 'POST', targetUuid: ids.join(',') },
  });
  if (!response.success || !Array.isArray(response.data)) return grouped;
  const rows = [...response.data].sort(
    (left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0),
  );
  for (const row of rows) {
    if (!row.targetUuid || !row.mediaId || !uuid.test(row.mediaId)) continue;
    const images = grouped.get(row.targetUuid) ?? [];
    images.push(`/api/media/${row.mediaId}`);
    grouped.set(row.targetUuid, images);
  }
  return grouped;
}

export async function readAttachedMedia(mediaId: string) {
  if (!uuid.test(mediaId)) return { ok: false as const, message: '이미지를 찾을 수 없습니다.' };
  const response = await springFetch.get<MediaFile>(matchApiUrl.media.item(mediaId));
  const key = response.data?.objectKey ?? '';
  if (!response.success || !key) {
    return { ok: false as const, message: response.message || '이미지를 찾을 수 없습니다.' };
  }
  return {
    ok: true as const,
    key,
    contentType: response.data?.contentType || 'application/octet-stream',
  };
}
