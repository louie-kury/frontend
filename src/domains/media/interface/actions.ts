'use server';

import { uploadMedia } from '@/domains/media/application/uploadMedia';
import { mediaRegistry } from '@/domains/media/composition';
import { isMediaUsage } from '@/domains/media/domain/policy';
import { readApiSession } from '@/lib/apiSession';

export async function uploadMediaFile(formData: FormData) {
  const file = formData.get('file');
  const usage = String(formData.get('usage') ?? '');
  if (!(file instanceof File) || !isMediaUsage(usage)) {
    return { ok: false as const, message: '올릴 파일을 확인해 주세요.' };
  }
  const session = await readApiSession();
  if (!session?.token) {
    return { ok: false as const, message: '로그인 후 파일을 올릴 수 있습니다.' };
  }
  try {
    return await uploadMedia(mediaRegistry, {
      usage,
      filename: file.name,
      contentType: file.type,
      body: new Uint8Array(await file.arrayBuffer()),
      accessToken: session.token,
    });
  } catch {
    return { ok: false as const, message: 'S3 설정이 없습니다.' };
  }
}
