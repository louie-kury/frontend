'use client';

import { useState } from 'react';
import { myPointBalance, pointCharges } from '@/domains/my/domain/catalog';
import { chargePoints } from '@/domains/my/interface/actions';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyPointCharge({ error }: { error?: string }) {
  const [pack, setPack] = useState('');
  const [confirm, setConfirm] = useState(false);
  return (
    <MyScreen
      title="포인트 충전"
      lead="금액을 고른 뒤 아래 충전을 누릅니다."
      footer={
        <button
          type="button"
          className={myPrimaryClass}
          disabled={!pack}
          onClick={() => setConfirm(true)}
        >
          충전
        </button>
      }
    >
      <Section tone="white" className="flex items-center justify-between p-4">
        <Text>보유 포인트</Text>
        <Text weight="bold">{myPointBalance}</Text>
      </Section>
      <ScreenForm id="charge-form" action={chargePoints}>
        <input type="hidden" name="pack" value={pack} />
        <div className="grid grid-cols-2 gap-2">
          {pointCharges.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={pack === item.id}
              onClick={() => setPack(item.id)}
              className={`rounded-[18px] px-3 py-3 text-left ${pack === item.id ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'}`}
            >
              {'popular' in item && item.popular ? (
                <span className="text-[11px] font-bold text-[#f4b576]">인기</span>
              ) : null}
              <span className="block text-sm font-bold">{item.points}</span>
              <span className="block text-xs">{item.price}</span>
            </button>
          ))}
        </div>
        {error ? (
          <Text size="caption" tone="danger">
            충전할 포인트를 선택해 주세요.
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      <MyConfirm
        open={confirm}
        title="이 포인트로 충전할까요?"
        confirmLabel="확인"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document.querySelector<HTMLButtonElement>('#charge-form button[type="submit"]')?.click();
        }}
      />
    </MyScreen>
  );
}
