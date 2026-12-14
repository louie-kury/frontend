import assert from 'node:assert/strict';
import { test } from 'node:test';
import { uploadMedia } from '@/domains/media/application/uploadMedia';
import type { MediaRegistryPort } from '@/domains/media/application/port';

const mediaId = '22222222-2222-4222-8222-222222222222';

function registry() {
  const calls: string[] = [];
  const port: MediaRegistryPort = {
    openUpload: async (input) => {
      calls.push(`open:${input.usage}`);
      return {
        ok: true,
        uploadId: '11111111-1111-4111-8111-111111111111',
        method: 'PUT',
        uploadUrl: 'https://storage.test/upload',
        headers: { 'Content-Type': input.contentType },
      };
    },
    completeUpload: async () => {
      calls.push('complete');
      return { ok: true, mediaId };
    },
    uploadFile: async () => {
      calls.push('multipart');
      return { ok: false, message: 'multipart' };
    },
  };
  return { port, calls };
}

test('프로필 사진은 저장소에 직접 올린 뒤 완료한다', async () => {
  const original = globalThis.fetch;
  const { port, calls } = registry();
  globalThis.fetch = async () => new Response(null, { status: 200 });
  try {
    const result = await uploadMedia(port, {
      usage: 'MEMBER_PROFILE',
      filename: 'profile.jpg',
      contentType: 'image/jpeg',
      body: Uint8Array.of(1, 2, 3),
      accessToken: 'token',
    });
    assert.deepEqual(result, { ok: true, mediaId, key: '11111111-1111-4111-8111-111111111111' });
    assert.deepEqual(calls, ['open:MEMBER_PROFILE', 'complete']);
  } finally {
    globalThis.fetch = original;
  }
});
