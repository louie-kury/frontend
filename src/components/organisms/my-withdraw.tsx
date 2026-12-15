'use client';

import { useState } from 'react';
import { withdrawNotes } from '@/domains/my/domain/catalog';
import { withdrawAccount } from '@/domains/my/interface/actions';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { useAuth } from '@/components/providers/AuthProvider';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyWithdraw({ error }: { error?: string }) {
  const { user } = useAuth();
  const [agree, setAgree] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const name = user?.name || '김길동';
  return (
    <MyScreen
      title="회원탈퇴"
      lead="탈퇴하면 포인트와 상담, 글이 함께 삭제되고 되돌릴 수 없습니다."
      backHref="/my/settings"
      footer={
        <button
          type="button"
          className={myPrimaryClass}
          disabled={!agree}
          onClick={() => setConfirm(true)}
        >
          탈퇴하기
        </button>
      }
    >
      <Text weight="bold">{name}님! 지금 탈퇴하시면 소중한 정보를 더이상 확인할 수 없습니다.</Text>
      <Section tone="alert" className="flex flex-col gap-2 p-4">
        <Text weight="bold">탈퇴 전 확인하실 내용</Text>
        {withdrawNotes.map((note) => (
          <Text key={note} size="caption">
            {note}
          </Text>
        ))}
      </Section>
      <ScreenForm id="withdraw-form" action={withdrawAccount}>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="agree"
            value="yes"
            checked={agree}
            onChange={(event) => setAgree(event.target.checked)}
          />
          <Text as="span" size="caption">
            위 내용을 확인했고 동의했어요.
          </Text>
        </label>
        <button type="submit" className="hidden" />
      </ScreenForm>
      {error ? (
        <Text size="caption" tone="danger">
          동의 후 탈퇴할 수 있습니다.
        </Text>
      ) : null}
      <MyConfirm
        open={confirm}
        title="탈퇴하시겠습니까?"
        body="삭제된 정보는 복구할 수 없습니다."
        confirmLabel="탈퇴"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document
            .querySelector<HTMLButtonElement>('#withdraw-form button[type="submit"]')
            ?.click();
        }}
      />
    </MyScreen>
  );
}
