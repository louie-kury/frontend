'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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

export function ConsultMatchingBody({
  status,
  requestUuid,
  name,
  meta,
  message = '',
}: {
  status: 'waiting' | 'matched' | 'failed' | 'invalid';
  requestUuid: string;
  name: string;
  meta: string;
  message?: string;
}) {
  const router = useRouter();
  const [stopOpen, setStopOpen] = useState(false);
  const [detail, setDetail] = useState(message);
  const [outcome, setOutcome] = useState(status);
  const [attempt, setAttempt] = useState(0);
  const failed = outcome === 'failed';

  useEffect(() => {
    if (status === 'invalid') {
      router.replace('/consult');
      return;
    }
    if (status === 'matched') {
      router.replace('/consult/session');
      return;
    }
    if (!requestUuid || status === 'failed') return;
    const source = new EventSource(
      `/api/matching/requests/${encodeURIComponent(requestUuid)}/wait`,
    );
    let settled = false;
    let closed = false;
    source.onmessage = (event) => {
      try {
        const body = JSON.parse(event.data) as { status?: string; message?: string };
        if (typeof body.message === 'string') setDetail(body.message);
        if (body.status === 'matched') {
          settled = true;
          source.close();
          router.push('/consult/session');
        }
        if (body.status === 'failed') {
          settled = true;
          source.close();
          setOutcome('failed');
        }
      } catch {
        source.close();
      }
    };
    source.onerror = () => {
      if (settled || closed) return;
      settled = true;
      source.close();
      window.setTimeout(() => setAttempt((value) => value + 1), 500);
    };
    return () => {
      closed = true;
      source.close();
    };
  }, [attempt, requestUuid, router, status]);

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
        <Section as="div" tone="panel" className="flex w-full flex-col items-center px-6 py-8">
          <ConsultMatchingMark />
          <Heading className="mt-5 text-center">
            {failed ? '수의사 매칭에 실패했습니다.' : '상담할 수의사를 매칭중입니다.'}
          </Heading>
          {detail ? (
            <Text size="caption" tone="muted" className="mt-2 text-center">
              {detail}
            </Text>
          ) : null}
          <Section as="div" tone="cream" className="mt-4 w-full px-3 py-3 text-center">
            <Text as="span" size="caption" className="block">
              {name}
            </Text>
            {meta && meta !== name ? (
              <Text as="span" size="caption" tone="muted" className="mt-1 block">
                {meta}
              </Text>
            ) : null}
          </Section>
        </Section>
      </div>
      <div className="shrink-0 px-5 pt-2 pb-6">
        <button type="button" onClick={() => setStopOpen(true)} className={matchSecondaryClass}>
          돌아가기
        </button>
      </div>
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
    </ConsultScreen>
  );
}
