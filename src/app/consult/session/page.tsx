import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { ConsultSessionForm } from '@/components/organisms/consult-session-form';
import { openConsultChat } from '@/domains/consult/application/consultChat';
import { readConsultDraft } from '@/domains/consult/application/consultService';
import { emptyConsultLive } from '@/domains/consult/domain/chat';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

export default function ConsultSessionPage() {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ConsultSessionLoader />
    </Suspense>
  );
}

async function ConsultSessionLoader() {
  const draft = await readConsultDraft();
  if (!draft.requestUuid) {
    redirect('/consult');
  }
  const live = await openConsultChat(draft).catch(() => ({
    ...emptyConsultLive,
    error: '상담 채팅 저장소에 연결하지 못했습니다.',
  }));
  return <ConsultSessionForm draft={draft} live={live} />;
}
