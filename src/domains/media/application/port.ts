import type { MediaUsage } from '@/domains/media/domain/policy';

export type StoredMedia = {
  bucket: string;
  key: string;
};

export type MediaObjectPort = {
  put(input: {
    key: string;
    body: Uint8Array;
    contentType: string;
  }): Promise<{ ok: true; bucket: string } | { ok: false; message: string }>;
  remove(key: string): Promise<{ ok: true } | { ok: false; message: string }>;
};

export type OpenedUpload = {
  uploadId: string;
  method: string;
  uploadUrl: string | null;
  headers: Record<string, string>;
};

export type PublishedMedia = { ok: true; mediaId: string; key: string };

export type MediaRegistryPort = {
  openUpload(input: {
    usage: MediaUsage;
    filename: string;
    contentType: string;
    size: number;
    accessToken: string;
    idempotencyKey: string;
  }): Promise<({ ok: true } & OpenedUpload) | { ok: false; message: string }>;
  completeUpload(input: {
    uploadId: string;
    accessToken: string;
  }): Promise<{ ok: true; mediaId: string } | { ok: false; pending: boolean; message: string }>;
  uploadFile(input: {
    usage: MediaUsage;
    filename: string;
    contentType: string;
    body: Uint8Array;
    accessToken: string;
    idempotencyKey: string;
  }): Promise<PublishedMedia | { ok: false; message: string }>;
};
