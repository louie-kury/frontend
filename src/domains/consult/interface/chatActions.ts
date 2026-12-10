'use server';

import { readConsultChat, sendConsultChatLine } from '@/domains/consult/application/consultChat';
import type { ConsultLive } from '@/domains/consult/domain/chat';
import { emptyConsultLive } from '@/domains/consult/domain/chat';
import { z } from 'zod';

const sendSchema = z
  .object({
    roomId: z.string().regex(/^[a-f0-9]{24}$/i),
    text: z.string().trim().max(300),
    mediaKind: z.enum(['image', 'video']).optional(),
    mediaName: z.string().trim().max(120).optional(),
  })
  .refine((value) => value.text.length > 0 || Boolean(value.mediaName), {
    message: '메시지를 입력해 주세요.',
  });

export async function loadConsultChat(roomId: string): Promise<ConsultLive> {
  try {
    return await readConsultChat(roomId);
  } catch {
    return { ...emptyConsultLive, error: '상담 채팅을 불러오지 못했습니다.' };
  }
}

export async function sendConsultChat(input: {
  roomId: string;
  text: string;
  mediaKind?: 'image' | 'video';
  mediaName?: string;
}) {
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, message: '메시지를 입력해 주세요.' };
  }
  return sendConsultChatLine(parsed.data);
}
