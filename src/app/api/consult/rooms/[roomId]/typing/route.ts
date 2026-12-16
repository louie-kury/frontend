import { readConsultDraft } from '@/domains/consult/application/consultService';
import { ensureConsultRoom } from '@/domains/consult/infrastructure/prisma/chatStore';
import { setConsultTyping } from '@/domains/consult/infrastructure/mongo/consultRooms';
import { readApiSession } from '@/lib/apiSession';

export async function POST(request: Request, context: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await context.params;
  const draft = await readConsultDraft().catch(() => null);
  if (!draft?.requestUuid) return Response.json({ ok: false }, { status: 401 });
  const session = await readApiSession().catch(() => null);
  const room = await ensureConsultRoom(draft, session?.accountId ?? '').catch(() => null);
  if (!room || room.id !== roomId || room.status !== 'open') {
    return Response.json({ ok: false }, { status: 404 });
  }
  const body = (await request.json().catch(() => null)) as { active?: boolean } | null;
  await setConsultTyping(roomId, 'caregiver', body?.active === true).catch(() => undefined);
  return Response.json({ ok: true });
}
