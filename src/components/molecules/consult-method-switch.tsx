'use client';

import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { methodOptions, type ConsultMethod } from '@/domains/consult/domain/catalog';

const shortLabel = {
  voice: '음성',
  video: '화상',
  chat: '채팅',
} as const;

export function ConsultMethodSwitch({ method }: { method: ConsultMethod | '' }) {
  return (
    <div
      className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1"
      role="group"
      aria-label="상담 방식 전환"
    >
      {methodOptions.map((option) => {
        const selected = method === option.id;
        return (
          <ConsultSubmitButton
            key={option.id}
            intent={`set-method:${option.id}`}
            pressed={selected}
            label={`${option.label}으로 전환`}
            pendingLabel={shortLabel[option.id]}
            className={`flex h-9 items-center justify-center gap-1 rounded-xl text-xs leading-[18px] font-bold ${
              selected ? 'bg-[#77565e] text-white' : 'text-[#796a70]'
            }`}
          >
            <span className={selected ? 'brightness-0 invert' : ''}>
              <ConsultIcon name={option.icon} alt="" />
            </span>
            {shortLabel[option.id]}
          </ConsultSubmitButton>
        );
      })}
    </div>
  );
}
