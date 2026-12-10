import { readConsultDraft } from '@/domains/consult/application/consultService';
import { watchMatchRequest } from '@/domains/consult/infrastructure/prisma/matchStore';
import { connection } from 'next/server';

export async function GET(request: Request, context: { params: Promise<{ requestUuid: string }> }) {
  await connection();
  const { requestUuid } = await context.params;
  const draft = await readConsultDraft();
  if (!draft.requestUuid || draft.requestUuid !== requestUuid) {
    return Response.json({ message: '이 매칭을 볼 수 없습니다.' }, { status: 403 });
  }

  const encoder = new TextEncoder();
  let closed = false;
  const stream = new ReadableStream({
    start(controller) {
      const write = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
        }
      };
      const finish = () => {
        if (closed) return;
        closed = true;
        clearInterval(ping);
        try {
          controller.close();
        } catch {
          // The browser already closed the stream.
        }
      };
      const ping = setInterval(() => write(': ping\n\n'), 15000);
      request.signal.addEventListener('abort', finish, { once: true });
      void watchMatchRequest(requestUuid, request.signal, (match) => {
        if (!match) {
          write(
            `data: ${JSON.stringify({ status: 'failed', message: '매칭 요청이 없습니다.' })}\n\n`,
          );
          finish();
          return;
        }
        write(`data: ${JSON.stringify(match)}\n\n`);
        if (match.status !== 'waiting') finish();
      }).catch(() => {
        write(
          `data: ${JSON.stringify({ status: 'failed', message: '매칭 상태를 확인하지 못했습니다.' })}\n\n`,
        );
        finish();
      });
    },
    cancel() {
      closed = true;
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
