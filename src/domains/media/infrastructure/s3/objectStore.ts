import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import type { MediaObjectPort } from '@/domains/media/application/port';

const missing = 'S3 설정이 없습니다.';

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(missing);
  }
  return value;
}

function client() {
  const sessionToken = process.env.AWS_SESSION_TOKEN?.trim();
  return new S3Client({
    region: required('AWS_REGION'),
    credentials: {
      accessKeyId: required('AWS_ACCESS_KEY_ID'),
      secretAccessKey: required('AWS_SECRET_ACCESS_KEY'),
      ...(sessionToken ? { sessionToken } : {}),
    },
  });
}

async function put(input: { key: string; body: Uint8Array; contentType: string }) {
  try {
    const bucket = required('AWS_S3_BUCKET');
    await client().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: input.key,
        Body: input.body,
        ContentType: input.contentType,
      }),
    );
    return { ok: true as const, bucket };
  } catch {
    return { ok: false as const, message: 'S3에 파일을 올리지 못했습니다.' };
  }
}

async function remove(key: string) {
  try {
    await client().send(
      new DeleteObjectCommand({
        Bucket: required('AWS_S3_BUCKET'),
        Key: key,
      }),
    );
    return { ok: true as const };
  } catch {
    return { ok: false as const, message: 'S3 파일을 삭제하지 못했습니다.' };
  }
}

export const s3MediaStore: MediaObjectPort = { put, remove };

export async function readMediaObject(key: string) {
  try {
    const response = await client().send(
      new GetObjectCommand({
        Bucket: required('AWS_S3_BUCKET'),
        Key: key,
      }),
    );
    const bytes = await response.Body?.transformToByteArray();
    if (!bytes) return { ok: false as const, message: '파일을 읽지 못했습니다.' };
    return {
      ok: true as const,
      bytes,
      contentType: response.ContentType || 'application/octet-stream',
    };
  } catch {
    return { ok: false as const, message: '파일을 읽지 못했습니다.' };
  }
}

export function mediaKeyPrefix() {
  return required('AWS_S3_PREFIX');
}
