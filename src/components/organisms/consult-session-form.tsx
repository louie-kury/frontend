'use client';

import { useActionState } from 'react';
import { submitConsultSession } from '@/domains/consult/interface/actions';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultOverlay } from '@/components/organisms/consult-overlays';
import { ConsultSessionBody } from '@/components/organisms/consult-session-body';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';

export function ConsultSessionForm({ draft }: { draft: ConsultDraft }) {
  const [state, formAction] = useActionState(submitConsultSession, draft);

  return (
    <ScreenForm id="consult-session-form" action={formAction} className="relative">
      <ConsultScreen
        title={sessionTitle(state)}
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
        <ConsultSessionBody state={state} />
      </ConsultScreen>
      <ConsultOverlay state={state} />
    </ScreenForm>
  );
}

function sessionTitle(state: ConsultDraft) {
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
