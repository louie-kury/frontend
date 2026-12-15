'use client';

import { useActionState } from 'react';
import Link from '@/components/ui/app-link';
import { submitConsultDone } from '@/domains/consult/interface/actions';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import {
  ConsultDoneBody,
  ConsultOverlay,
  type ConsultVetCard,
} from '@/components/organisms/consult-overlays';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';

export function ConsultDoneForm({
  draft,
  vet = null,
}: {
  draft: ConsultDraft;
  vet?: ConsultVetCard | null;
}) {
  const [state, formAction] = useActionState(submitConsultDone, draft);

  return (
    <ScreenForm action={formAction} className="relative">
      {state.overlay === 'review' ? null : (
        <input type="hidden" name="rating" value={String(state.rating)} />
      )}
      {state.overlay === 'review' ? null : (
        <input type="hidden" name="review" value={state.review} />
      )}
      <ConsultScreen
        title="상담 완료"
        back={
          <Link
            href="/consult"
            aria-label="뒤로가기"
            className="flex size-11 items-center justify-center"
          >
            <ConsultIcon name="icon-chevron-left.svg" />
          </Link>
        }
      >
        <ConsultDoneBody state={state} vet={vet} />
      </ConsultScreen>
      <ConsultOverlay state={state} vet={vet} />
    </ScreenForm>
  );
}
