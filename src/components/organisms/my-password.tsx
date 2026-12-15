'use client';

import { useState } from 'react';
import { passwordRules } from '@/domains/my/domain/catalog';
import { changePassword } from '@/domains/my/interface/actions';
import { myInputClass, myLabelClass, myPrimaryClass } from '@/components/atoms/my-field';
import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyPassword({ error }: { error?: string }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const mismatch = confirm.length > 0 && next !== confirm;
  const ready = current.length > 0 && next.length >= 8 && next === confirm;
  return (
    <MyScreen
      title="비밀번호 재설정"
      lead="현재 비밀번호를 확인한 다음 새 비밀번호를 저장합니다."
      backHref="/my/settings"
      footer={
        <button type="submit" form="password-form" className={myPrimaryClass} disabled={!ready}>
          변경
        </button>
      }
    >
      <Text size="caption" tone="muted">
        개인정보를 안전하게 보호하기 위해 기존 비밀번호를 입력하고 새로운 비밀번호를 설정해주세요.
      </Text>
      <Section tone="note" className="flex flex-col gap-1 p-4">
        <Text size="caption" weight="bold">
          안전도
        </Text>
        {passwordRules.map((rule) => (
          <Text key={rule} size="caption">
            {rule}
          </Text>
        ))}
      </Section>
      <ScreenForm id="password-form" action={changePassword} className="gap-3">
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>현재 비밀번호</span>
          <input
            type="password"
            name="current"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
            placeholder="현재 비밀번호를 입력해 주세요."
            className={myInputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>새 비밀번호</span>
          <input
            type="password"
            name="next"
            value={next}
            onChange={(event) => setNext(event.target.value)}
            placeholder="새 비밀번호를 입력해 주세요."
            className={myInputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>새 비밀번호 확인</span>
          <input
            type="password"
            name="confirm"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="새 비밀번호를 한번 더 입력해 주세요."
            className={myInputClass}
          />
        </label>
      </ScreenForm>
      {mismatch || error === 'mismatch' ? (
        <Text size="caption" tone="danger">
          비밀번호가 일치하지 않습니다.
        </Text>
      ) : null}
      {error === 'rule' ? (
        <Text size="caption" tone="danger">
          비밀번호 조건을 확인해 주세요.
        </Text>
      ) : null}
    </MyScreen>
  );
}
