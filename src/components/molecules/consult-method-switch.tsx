'use client';

import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { SegmentedControl, segmentItemClass } from '@/components/ui/segmented-control';
import { methodOptions, type ConsultMethod } from '@/domains/consult/domain/catalog';

const shortLabel = {
  voice: '음성',
  video: '화상',
  chat: '채팅',
} as const;

export function ConsultMethodSwitch({ method }: { method: ConsultMethod | '' }) {
  return (
    <SegmentedControl label="상담 방식 전환" columns={3} tone="consult">
      {methodOptions.map((option) => {
        const selected = method === option.id;
        return (
          <ConsultSubmitButton
            key={option.id}
            intent={`set-method:${option.id}`}
            pressed={selected}
            label={`${option.label}으로 전환`}
            pendingLabel={shortLabel[option.id]}
            className={segmentItemClass(selected)}
          >
            <span>
              <ConsultIcon name={option.icon} alt="" />
            </span>
            {shortLabel[option.id]}
          </ConsultSubmitButton>
        );
      })}
    </SegmentedControl>
  );
}
