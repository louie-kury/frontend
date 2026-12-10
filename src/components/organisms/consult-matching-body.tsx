'use client';

import { useEffect, useState } from 'react';
import { stopConsultMatch } from '@/domains/consult/interface/actions';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultProgressButton } from '@/components/atoms/consult-progress-button';
import { ConsultMatchingMark } from '@/components/atoms/consult-status-mark';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { Section } from '@/components/ui/section';
import { Heading, Text } from '@/components/ui/type';

const matchSecondaryClass =
  'flex h-12 w-full items-center justify-center rounded-[13px] border border-[#e6d8d2] bg-white text-[15px] font-medium text-[#4e3b3d] shadow-none';

const matchSecondarySplitClass =
  'flex h-12 flex-1 items-center justify-center rounded-[13px] border border-[#e6d8d2] bg-white text-[15px] font-medium text-[#4e3b3d] shadow-none';

export function ConsultMatchingBody({ name, meta }: { name: string; meta: string }) {
  const [stopOpen, setStopOpen] = useState(false);

  useEffect(() => {
    if (stopOpen) {
      return;
    }
    const timer = window.setTimeout(() => {
      document.getElementById('consult-match-wait')?.click();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [stopOpen]);

  return (
    <ConsultScreen
      title="수의사 매칭"
      back={
        <button
          type="button"
          aria-label="뒤로가기"
          onClick={() => setStopOpen(true)}
          className="flex size-11 items-center justify-center"
        >
          <ConsultIcon name="icon-chevron-left.svg" />
        </button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-5">
        <button id="consult-match-wait" type="submit" className="sr-only">
          매칭 결과 확인
        </button>
        <Section as="div" tone="panel" className="flex w-full flex-col items-center px-6 py-8">
          <ConsultMatchingMark />
          <Heading className="mt-5 text-center">상담할 수의사를 매칭중입니다.</Heading>
          <Section as="div" tone="cream" className="mt-4 w-full px-3 py-3 text-center">
            <Text as="span" size="caption" className="block">
              {name}
            </Text>
            <Text as="span" size="caption" tone="muted" className="mt-1 block">
              {meta}
            </Text>
          </Section>
        </Section>
        <button
          type="button"
          onClick={() => setStopOpen(true)}
          className={`${matchSecondaryClass} mt-5`}
        >
          돌아가기
        </button>
        <BottomDrawer open={stopOpen} title="매칭을 중지할까요?" onClose={() => setStopOpen(false)}>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStopOpen(false)}
              className={matchSecondarySplitClass}
            >
              취소
            </button>
            <ConsultProgressButton layout="split" formAction={stopConsultMatch}>
              확인
            </ConsultProgressButton>
          </div>
        </BottomDrawer>
      </div>
    </ConsultScreen>
  );
}
