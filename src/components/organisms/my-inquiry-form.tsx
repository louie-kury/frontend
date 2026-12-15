'use client';

import { useState } from 'react';
import { inquiryCategories, type Inquiry } from '@/domains/my/domain/catalog';
import { saveInquiry } from '@/domains/my/interface/actions';
import {
  myInputClass,
  myLabelClass,
  myPrimaryClass,
  mySecondaryClass,
} from '@/components/atoms/my-field';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyInquiryForm({ inquiry, error }: { inquiry?: Inquiry; error?: string }) {
  const [title, setTitle] = useState(inquiry?.title ?? '');
  const [category, setCategory] = useState(inquiry?.category ?? '');
  const [body, setBody] = useState(inquiry?.body ?? '');
  const [draft, setDraft] = useState(!inquiry);
  const [picker, setPicker] = useState(false);
  const ready = title.trim() && category && body.trim();
  return (
    <MyScreen
      title={inquiry ? '문의 수정' : '문의 등록'}
      lead="제목, 분류, 내용을 적으면 등록할 수 있습니다."
      backHref="/my/inquiries"
      footer={
        <button type="submit" form="inquiry-form" className={myPrimaryClass} disabled={!ready}>
          {inquiry ? '수정하기' : '등록하기'}
        </button>
      }
    >
      <ScreenForm id="inquiry-form" action={saveInquiry} className="gap-3">
        {inquiry ? <input type="hidden" name="id" value={inquiry.id} /> : null}
        <input type="hidden" name="category" value={category} />
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>제목</span>
          <input
            name="title"
            value={title}
            maxLength={30}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="제목을 입력해주세요. (최대 30자)"
            className={myInputClass}
          />
        </label>
        <div className="flex flex-col gap-1">
          <span className={myLabelClass}>분야</span>
          <button
            type="button"
            onClick={() => setPicker(true)}
            className={`${myInputClass} text-left ${category ? '' : 'text-[#8d7266]'}`}
          >
            {category || '선택'}
          </button>
        </div>
        <label className="flex flex-col gap-1">
          <span className={myLabelClass}>내용</span>
          <textarea
            name="body"
            value={body}
            maxLength={1000}
            onChange={(event) => setBody(event.target.value)}
            placeholder="내용을 입력해주세요."
            className="min-h-36 w-full rounded-xl border border-[#e6d8d2] bg-white p-3 text-sm"
          />
          <Text size="caption" tone="muted">
            {body.length}/1000
          </Text>
        </label>
        <Text size="caption" tone="muted">
          첨부 이미지 · JPG·JPEG·PNG·WEBP / 각 10MB 이하 / 최대 5개
        </Text>
        {error ? (
          <Text size="caption" tone="danger">
            제목, 분야, 내용을 입력해 주세요.
          </Text>
        ) : null}
      </ScreenForm>
      <BottomDrawer open={picker} title="분야" onClose={() => setPicker(false)}>
        {inquiryCategories
          .filter((item) => item !== '전체')
          .map((item) => (
            <button
              key={item}
              type="button"
              className={`${mySecondaryClass} mt-2`}
              onClick={() => {
                setCategory(item);
                setPicker(false);
              }}
            >
              {item}
            </button>
          ))}
      </BottomDrawer>
      <MyConfirm
        open={draft}
        title="임시저장한 글이 있습니다. 가장 최근 글을 불러오시겠습니까?"
        confirmLabel="불러오기"
        cancelLabel="새로 작성"
        onCancel={() => setDraft(false)}
        onConfirm={() => {
          setTitle('로그인이 되지않습니다.');
          setCategory('회원·계정');
          setBody(
            '앱에 로그인하려고 하는데 오류가 발생합니다. 비밀번호를 재설정해도 로그인이 되지 않습니다. 확인 부탁드립니다.',
          );
          setDraft(false);
        }}
      />
    </MyScreen>
  );
}
