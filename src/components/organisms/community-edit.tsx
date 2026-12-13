'use client';

import { useState } from 'react';
import { updateCommunityPost } from '@/domains/board/interface/actions';
import type { CommunityPostView } from '@/domains/board/domain/feed';
import { BoardEditor } from '@/components/molecules/board-editor';
import { BoardTitleField } from '@/components/molecules/board-title-field';
import { BoardImagePicker } from '@/components/molecules/board-image-picker';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { BoardScreen } from '@/components/templates/board-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Text, textClass } from '@/components/ui/type';

const editErrors: Record<string, string> = {
  media:
    '사진 변경을 완료하지 못했습니다. 글과 사진을 다시 확인해 주세요. 기존 사진 교체·삭제는 아직 지원되지 않을 수 있습니다.',
  required: '제목과 내용을 입력해 주세요.',
  failed: '글을 수정하지 못했습니다. 로그인 상태와 작성자를 확인해 주세요.',
};

export function CommunityEdit({ post, error }: { post: CommunityPostView | null; error?: string }) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [body, setBody] = useState(post?.body ?? '');
  const [confirm, setConfirm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const ready = !uploading && title.trim().length > 0 && body.trim().length > 0;
  if (!post) {
    return (
      <BoardScreen title="커뮤니티 글 수정" backHref="/community">
        <Text>{error === 'failed' ? editErrors.failed : '글을 찾을 수 없습니다.'}</Text>
      </BoardScreen>
    );
  }
  return (
    <BoardScreen
      title="커뮤니티 글 수정"
      backHref={`/community/${post.id}`}
      action={
        <button
          type="button"
          disabled={!ready}
          onClick={() => setConfirm(true)}
          className={`px-1 disabled:text-[#cfc4c0] ${textClass({ size: 'body', weight: 'medium' })}`}
        >
          완료
        </button>
      }
    >
      <ScreenForm id="community-edit-form" action={updateCommunityPost} className="gap-3">
        <input type="hidden" name="id" value={post.id} />
        <BoardTitleField value={title} onChange={setTitle} />
        {post.category ? (
          <Text size="caption" tone="muted">
            카테고리 {post.category}
          </Text>
        ) : null}
        <BoardEditor value={body} onChange={setBody} />
        <BoardImagePicker initialImages={post.images} onUploading={setUploading} />
        {error ? (
          <Text size="caption" tone="danger">
            {editErrors[error] ?? editErrors.failed}
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      <MyConfirm
        open={confirm}
        title="해당 글을 수정하시겠습니까?"
        confirmLabel="확인"
        cancelLabel="취소"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document
            .querySelector<HTMLButtonElement>('#community-edit-form button[type="submit"]')
            ?.click();
        }}
      />
    </BoardScreen>
  );
}
