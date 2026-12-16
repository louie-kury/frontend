import { readConsultDraft } from '@/domains/consult/application/consultService';
import { findConsultRoomById } from '@/domains/consult/infrastructure/mongo/consultRooms';
import {
  ensureConsultRoom,
  readConsultFeed,
} from '@/domains/consult/infrastructure/prisma/chatStore';
import { readApiSession } from '@/lib/apiSession';
import { connection } from 'next/server';

export async function GET(request: Request, context: { params: Promise<{ roomId: string }> }) {
  await connection();
  const { roomId } = await context.params;
  const draft = await readConsultDraft();
  if (!draft.requestUuid) {
    return new Response(null, { status: 401 });
  }
  const session = await readApiSession();
  const room = await ensureConsultRoom(draft, session?.accountId ?? '');
  const posted = await findConsultRoomById(roomId).catch(() => null);
  if (room.requestUuid !== draft.requestUuid || (posted && posted.requestUuid !== draft.requestUuid)) {
    return new Response(null, { status: 403 });
  }

  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream({
    start(controller) {
      const write = (chunk: string) => {
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          // The browser already closed the stream.
        }
      };
      const publish = async () => {
        write(`data: ${JSON.stringify(await readConsultFeed(room.id))}\n\n`);
      };
      void publish().catch(() => {
        write(
          `event: denied\ndata: ${JSON.stringify({ message: '상담 채팅을 불러오지 못했습니다.' })}\n\n`,
        );
      });
      timer = setInterval(() => {
        void publish().catch(() => undefined);
      }, 1000);
      request.signal.addEventListener(
        'abort',
        () => {
          if (timer) {
            clearInterval(timer);
          }
          try {
            controller.close();
          } catch {
            // Already closed.
          }
        },
        { once: true },
      );
    },
    cancel() {
      if (timer) {
        clearInterval(timer);
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
