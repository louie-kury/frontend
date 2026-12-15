'use client';

import { useState } from 'react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import { inquiryAnswer, inquiryStatusLabel, type Inquiry } from '@/domains/my/domain/catalog';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MyInquiryDetail({ inquiry, notice }: { inquiry: Inquiry; notice?: string }) {
  const router = useRouter();
  const [follow, setFollow] = useState('');
  const [sent, setSent] = useState('');
  const [menu, setMenu] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [close, setClose] = useState(false);
  const [closed, setClosed] = useState(inquiry.status === '종료');
  const answered = inquiry.status === '완료' || inquiry.status === '종료';
  return (
    <MyScreen
      title="문의 상세"
      lead="답변이 달리면 이어서 묻거나 문의를 끝낼 수 있습니다."
      backHref="/my/inquiries"
      notice={notice === 'saved' ? '문의를 수정했습니다.' : undefined}
    >
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <Text size="caption" tone="brand">
            {inquiry.category}
          </Text>
          <div className="flex items-center gap-2">
            <Text size="caption" tone="muted">
              {closed ? '문의종료' : inquiryStatusLabel[inquiry.status]}
            </Text>
            {inquiry.status === '대기' ? (
              <button
                type="button"
                aria-label="더보기"
                className="text-sm font-bold text-[#4e3b3d]"
                onClick={() => setMenu(true)}
              >
                더보기
              </button>
            ) : null}
          </div>
        </div>
        <Text weight="bold">{inquiry.title}</Text>
        <Text size="caption" tone="muted">
          {inquiry.author} · {inquiry.at}
        </Text>
        <Text size="caption">{inquiry.body}</Text>
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="w-fit overflow-hidden rounded-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/home/pet-poodle.png" alt="첨부 이미지" className="size-16 object-cover" />
        </button>
      </Section>
      {answered ? (
        <Section tone="note" className="flex flex-col gap-1 p-4">
          <Text size="caption" weight="bold">
            답변 · {inquiryAnswer.author}
          </Text>
          <Text size="caption" tone="muted">
            {inquiryAnswer.at}
          </Text>
          <Text size="caption">{inquiryAnswer.body}</Text>
        </Section>
      ) : (
        <Text size="caption" tone="muted">
          등록된 답변이 없습니다.
        </Text>
      )}
      {sent ? (
        <Section tone="white" className="flex flex-col gap-1 p-4">
          <Text size="caption" weight="bold">
            추가 문의
          </Text>
          <Text size="caption">{sent}</Text>
          <button
            type="button"
            className="w-fit text-xs font-bold text-[#4e3b3d]"
            onClick={() => {
              setFollow(sent);
              setSent('');
            }}
          >
            수정
          </button>
        </Section>
      ) : null}
      {answered && !closed ? (
        <div className="flex flex-col gap-2">
          <Text size="caption" tone="muted">
            추가 문의가 없을 경우, 2026.10.28 자동 종료됩니다.
          </Text>
          <textarea
            value={follow}
            maxLength={1000}
            onChange={(event) => setFollow(event.target.value)}
            placeholder="추가 문의할 내용을 입력해주세요."
            className="min-h-24 w-full rounded-xl border border-[#e6d8d2] bg-white p-3 text-sm"
          />
          <Text size="caption" tone="muted">
            {follow.length} / 1000
          </Text>
          <button
            type="button"
            className={myPrimaryClass}
            disabled={!follow.trim()}
            onClick={() => {
              setSent(follow.trim());
              setFollow('');
            }}
          >
            추가 문의
          </button>
          <button type="button" className={mySecondaryClass} onClick={() => setClose(true)}>
            문의 종료하기
          </button>
        </div>
      ) : null}
      <BottomDrawer open={menu} title="문의" onClose={() => setMenu(false)}>
        <Link href={`/my/inquiries/${inquiry.id}/edit`} className={mySecondaryClass}>
          수정
        </Link>
        <button
          type="button"
          className={`${mySecondaryClass} mt-2`}
          onClick={() => router.push('/my/inquiries')}
        >
          삭제
        </button>
      </BottomDrawer>
      {zoom ? (
        <button
          type="button"
          aria-label="이미지 닫기"
          className="absolute inset-0 z-40 flex items-center justify-center bg-[#1c1416]/80 p-6"
          onClick={() => setZoom(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/home/pet-poodle.png"
            alt=""
            className="max-h-full w-full rounded-2xl object-contain"
          />
        </button>
      ) : null}
      <MyConfirm
        open={close}
        title="문의를 종료할까요?"
        confirmLabel="종료"
        onCancel={() => setClose(false)}
        onConfirm={() => {
          setClosed(true);
          setClose(false);
        }}
      />
    </MyScreen>
  );
}
