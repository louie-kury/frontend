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
  const live = await openConsultChat(draft).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'unknown';
    console.error('consult session open failed', message);
    return {
      ...emptyConsultLive,
      error:
        error instanceof Error && error.message === '수의사 매칭을 기다리고 있습니다.'
          ? error.message
          : '상담 채팅 저장소에 연결하지 못했습니다.',
    };
  });
  return <ConsultSessionForm draft={draft} live={live} />;
}
