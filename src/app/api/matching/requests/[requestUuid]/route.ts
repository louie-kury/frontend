import { readConsultDraft } from '@/domains/consult/application/consultService';
import { readMatchRequest } from '@/domains/consult/infrastructure/prisma/matchStore';
import { connection } from 'next/server';

export async function GET(
  _request: Request,
  context: { params: Promise<{ requestUuid: string }> },
) {
  await connection();
  const { requestUuid } = await context.params;
  const draft = await readConsultDraft();
  if (!draft.requestUuid || draft.requestUuid !== requestUuid) {
    return Response.json({ message: '이 매칭을 볼 수 없습니다.' }, { status: 403 });
  }
  try {
    const match = await readMatchRequest(requestUuid);
    if (!match) {
      return Response.json({ message: '매칭 요청이 없습니다.' }, { status: 404 });
    }
    return Response.json(match);
  } catch {
    return Response.json({ message: '매칭 상태를 불러오지 못했습니다.' }, { status: 503 });
  }
}
