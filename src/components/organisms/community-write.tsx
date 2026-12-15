'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { draftPost } from '@/domains/board/domain/catalog';
import type { BoardCategoryView } from '@/domains/board/domain/feed';
import { saveCommunityPost } from '@/domains/board/interface/actions';
import { BoardComposerFields } from '@/components/molecules/board-composer-fields';
import { BoardEditor } from '@/components/molecules/board-editor';
import { BoardTitleField } from '@/components/molecules/board-title-field';
import { BoardImagePicker } from '@/components/molecules/board-image-picker';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { BoardScreen } from '@/components/templates/board-screen';
import { primaryActionClass, secondaryActionClass } from '@/components/ui/action-button';
import { Text } from '@/components/ui/type';

const writeErrors: Record<string, string> = {
  required: '제목과 내용을 입력해 주세요.',
  failed: '글을 등록하지 못했습니다. 로그인 상태와 내용을 확인해 주세요.',
  image: '이미지를 올리지 못했습니다. 파일 형식과 로그인 상태를 확인해 주세요.',
};

export function CommunityWrite({
  error,
  categories,
  categoryError = '',
}: {
  error?: string;
  categories: BoardCategoryView[];
  categoryError?: string;
}) {
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [picker, setPicker] = useState(false);
  const [draft, setDraft] = useState(true);
  const ready = title.trim().length > 0 && body.trim().length > 0;
  const categoryName = categories.find((item) => item.id === category)?.name ?? '';
  return (
    <BoardScreen
      title="커뮤니티 글쓰기"
      backHref="/community"
      formId="community-form"
      formAction={saveCommunityPost}
      footer={<CommunityWriteSubmit ready={ready} />}
    >
      <div className="flex flex-col gap-3">
        <input type="hidden" name="category" value={category} />
        <BoardComposerFields category={categoryName} onPickCategory={() => setPicker(true)} />
        <BoardTitleField value={title} onChange={setTitle} />
        <BoardEditor value={body} onChange={setBody} />
        <BoardImagePicker />
        {categoryError ? (
          <Text size="caption" tone="danger">
            {categoryError}
          </Text>
        ) : null}
        {categories.length === 0 ? (
          <Text size="caption" tone="muted">
            카테고리는 아이디로 로그인한 뒤에 불러옵니다. 없어도 글은 등록할 수 있습니다.
          </Text>
        ) : null}
        {error ? (
          <Text size="caption" tone="danger">
            {writeErrors[error] ?? '글을 등록하지 못했습니다.'}
          </Text>
        ) : null}
      </div>
      <BottomDrawer open={picker} title="카테고리" onClose={() => setPicker(false)}>
        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`${secondaryActionClass} mt-2`}
            onClick={() => {
              setCategory(item.id);
              setPicker(false);
            }}
          >
            {item.name}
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
          setCategory(categories.find((item) => item.name === draftPost.category)?.id ?? '');
          setTitle(draftPost.body.split('\n')[0]?.trim().slice(0, 40) ?? '');
          setBody(draftPost.body);
          setDraft(false);
        }}
      />
    </BoardScreen>
  );
}

function CommunityWriteSubmit({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return (
    <>
      <p className="sr-only" role="status">
        {pending ? '글을 서버로 보내는 중입니다.' : ''}
      </p>
      <button
        type="submit"
        disabled={!ready || pending}
        aria-busy={pending}
        className={primaryActionClass}
      >
        {pending ? '등록 중' : '글쓰기'}
      </button>
    </>
  );
}
