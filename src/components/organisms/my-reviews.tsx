'use client';

import { useState } from 'react';
import Link from '@/components/ui/app-link';
import { careRecord } from '@/domains/my/domain/catalog';
import { saveReview } from '@/domains/my/interface/actions';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyRecordCard } from '@/components/molecules/my-record-card';
import { MySegmentButton } from '@/components/molecules/my-segment-button';
import { MySort } from '@/components/molecules/my-sort';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { ScreenForm } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

export function MyReviews({ notice, initialTab }: { notice?: string; initialTab?: string }) {
  const [tab, setTab] = useState<'ready' | 'draft' | 'done'>(
    initialTab === 'done' || notice === 'review' ? 'done' : 'ready',
  );
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [sort, setSort] = useState('최신 순');
  const action = tab === 'ready' ? '리뷰 쓰기' : tab === 'draft' ? '이어서 쓰기' : '리뷰보기';
  return (
    <MyScreen
      title="리뷰 관리"
      lead="상담이 끝난 뒤 리뷰를 쓰거나, 이미 남긴 리뷰를 봅니다."
      notice={notice === 'review' ? '리뷰를 등록했습니다.' : undefined}
    >
      <SegmentedControl label="리뷰 상태" columns={3}>
        <MySegmentButton pressed={tab === 'ready'} onClick={() => setTab('ready')}>
          작성가능
        </MySegmentButton>
        <MySegmentButton pressed={tab === 'draft'} onClick={() => setTab('draft')}>
          작성중
        </MySegmentButton>
        <MySegmentButton pressed={tab === 'done'} onClick={() => setTab('done')}>
          작성완료
        </MySegmentButton>
      </SegmentedControl>
      <MySort options={['최신 순', '상담일자 순', '상담시간 순']} value={sort} onChange={setSort} />
      <MyRecordCard record={careRecord} />
      {tab === 'done' ? (
        <Link href="/my/reviews/consult-1" className={myPrimaryClass}>
          {action}
        </Link>
      ) : (
        <button type="button" className={myPrimaryClass} onClick={() => setOpen(true)}>
          {action}
        </button>
      )}
      <BottomDrawer open={open} title="상담은 어떠셨나요?" onClose={() => setOpen(false)}>
        <ScreenForm id="review-form" action={saveReview} className="gap-3">
          <textarea
            name="body"
            value={body}
            maxLength={200}
            onChange={(event) => setBody(event.target.value)}
            placeholder="1자 이상 입력해주세요."
            className="min-h-32 w-full rounded-xl border border-[#e6d8d2] bg-white p-3 text-sm"
          />
          <Text size="caption" tone="muted">
            {body.length} / 200
          </Text>
          <button
            type="button"
            className={myPrimaryClass}
            disabled={body.trim().length < 1}
            onClick={() => setConfirm(true)}
          >
            등록
          </button>
          <button type="submit" className="hidden" />
        </ScreenForm>
      </BottomDrawer>
      <MyConfirm
        open={confirm}
        title="리뷰를 등록하시겠습니까?"
        confirmLabel="등록"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document.querySelector<HTMLButtonElement>('#review-form button[type="submit"]')?.click();
        }}
      />
    </MyScreen>
  );
}
