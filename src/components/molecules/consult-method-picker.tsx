'use client';

import { useState } from 'react';
import { ConsultMethodGlyph } from '@/components/atoms/consult-method-glyph';
import { ConsultProgressButton } from '@/components/atoms/consult-progress-button';
import { SegmentedControl, segmentItemClass } from '@/components/ui/segmented-control';
import { methodOptions, type ConsultMethod } from '@/domains/consult/domain/catalog';

export function ConsultMethodPicker({ ready }: { ready: boolean }) {
  const [method, setMethod] = useState<ConsultMethod | ''>('');

  return (
    <div className="relative z-10 w-full shrink-0 px-5 pt-2 pb-5">
      <SegmentedControl label="상담 방식" columns={3} tone="consult">
        {methodOptions.map((option) => {
          const selected = method === option.id;
          return (
            <button
              key={option.id}
              type="button"
              disabled={!ready}
              aria-pressed={selected}
              onClick={() => setMethod(option.id)}
              className={segmentItemClass(selected)}
            >
              <ConsultMethodGlyph name={option.icon} />
              <span>{option.label.replace(' 상담', '')}</span>
            </button>
          );
        })}
      </SegmentedControl>
      <div className="mt-3">
        {method ? (
          <ConsultProgressButton
            intent={`start:${method}`}
            disabled={!ready}
            pendingLabel="매칭 준비 중"
            label="수의사 매칭"
          >
            수의사 매칭
          </ConsultProgressButton>
        ) : (
          <ConsultProgressButton type="button" disabled label="수의사 매칭">
            수의사 매칭
          </ConsultProgressButton>
        )}
      </div>
    </div>
  );
}
