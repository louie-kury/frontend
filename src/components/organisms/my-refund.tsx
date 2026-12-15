'use client';

import { useState } from 'react';
import { refundPlan } from '@/domains/my/domain/catalog';
import { requestRefund } from '@/domains/my/interface/actions';
import { myInputClass, myLabelClass, myPrimaryClass } from '@/components/atoms/my-field';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyRefund({ error }: { error?: string }) {
  const [amount, setAmount] = useState('100000');
  const [reason, setReason] = useState('');
  const [confirm, setConfirm] = useState(false);
  const ready = Number(amount) >= 100 && reason.trim().length > 0 && reason.trim().length <= 20;
  return (
    <MyScreen
      title="포인트 환불 신청"
      lead="충전한 포인트만 신청할 수 있습니다."
      footer={
        <button
          type="button"
          className={myPrimaryClass}
          disabled={!ready}
          onClick={() => setConfirm(true)}
        >
          환불접수
        </button>
      }
    >
      <Section tone="white" className="grid grid-cols-2 gap-3 p-4">
        <Stack label="보유 포인트" value="100,500 P" />
        <Stack label="환불가능 포인트" value="100,000 P" />
        <Stack label="환불불가 포인트" value="0 P" />
        <Stack label="환불수수료" value="500원" />
      </Section>
      <Text size="caption" tone="muted">
        기존 결제수단으로 환불 됩니다. 먼저 결제했던 내역 순서로 환불/취소 됩니다.
      </Text>
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <Text weight="bold">환불예정 내역</Text>
        {refundPlan.map((item, index) => (
          <div key={`${item.method}-${index}`} className="flex justify-between">
            <Text size="caption">{item.method}</Text>
            <Text size="caption" weight="bold">
              {item.amount}
            </Text>
          </div>
        ))}
        <Text weight="bold">총 환불 예정 금액 100,000 P</Text>
      </Section>
      <ScreenForm id="refund-form" action={requestRefund} className="gap-3">
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>환불 신청 포인트</span>
          <input
            name="amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/[^0-9]/g, ''))}
            className={myInputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>환불사유</span>
          <input
            name="reason"
            value={reason}
            maxLength={20}
            onChange={(event) => setReason(event.target.value)}
            placeholder="상세사유 입력(20자 이내)"
            className={myInputClass}
          />
        </label>
        <button type="submit" className="hidden" />
      </ScreenForm>
      <Text size="caption" tone="muted">
        환불 수수료는 남은 포인트 금액에 10%입니다. 100포인트 미만의 금액은 환불이 불가능합니다.
      </Text>
      {error ? (
        <Text size="caption" tone="danger">
          환불 포인트와 사유를 확인해 주세요.
        </Text>
      ) : null}
      <MyConfirm
        open={confirm}
        title="환불신청 하시겠습니까?"
        confirmLabel="확인"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document.querySelector<HTMLButtonElement>('#refund-form button[type="submit"]')?.click();
        }}
      />
    </MyScreen>
  );
}

function Stack({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Text size="caption" tone="muted">
        {label}
      </Text>
      <Text weight="bold">{value}</Text>
    </div>
  );
}
