'use client';

import { useActionState } from 'react';
import { submitConsultSession } from '@/domains/consult/interface/actions';
import type { ConsultLive } from '@/domains/consult/domain/chat';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultOverlay } from '@/components/organisms/consult-overlays';
import { ConsultSessionBody } from '@/components/organisms/consult-session-body';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';

export function ConsultSessionForm({ draft, live }: { draft: ConsultDraft; live: ConsultLive }) {
  const [state, formAction] = useActionState(submitConsultSession, draft);

  return (
    <ScreenForm id="consult-session-form" action={formAction} className="relative">
      <input type="hidden" name="roomId" value={live.roomId} />
      <ConsultScreen
        title={sessionTitle(state, live.ended)}
        back={
          <button
            type="submit"
            name="intent"
            value="open-end"
            aria-label="뒤로가기"
            className="flex size-11 items-center justify-center"
          >
            <ConsultIcon name="icon-chevron-left.svg" />
          </button>
        }
      >
        <ConsultSessionBody state={state} live={live} />
      </ConsultScreen>
      <ConsultOverlay
        state={state}
        vet={{
          name: live.vetName,
          field: live.vetField,
          clinic: live.clinic,
          address: live.clinicAddress,
        }}
      />
    </ScreenForm>
  );
}

function sessionTitle(state: ConsultDraft, ended: boolean) {
  if (ended) {
    return '상담 종료';
  }
  if (state.method === 'chat') {
    return '채팅 상담';
  }
  if (state.method === 'voice') {
    return '음성 상담';
  }
  if (state.panel === 'chat' || state.panel === 'memo') {
    return '화상 상담 · 메모';
  }
  return '화상 상담';
}
