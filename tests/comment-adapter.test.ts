import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCommentPage, postComment } from '@/domains/board/infrastructure/spring/commentAdapter';
import { springFetch } from '@/lib/fetchClients';

const session = { accountId: '11111111-1111-4111-8111-111111111111', token: 'test' };
const created = {
  commentUuid: '22222222-2222-4222-8222-222222222222',
  postUuid: '33333333-3333-4333-8333-333333333333',
  parentCommentUuid: null,
  depth: 1,
  authorUuid: session.accountId,
  content: '댓글',
};

test('등록 응답은 조회 전용 필드 없이 처리하고 부모가 다른 응답은 거부한다', async (t) => {
  t.mock.method(springFetch, 'post', async () => ({ success: true, data: created }));
  const save = (parent?: string) =>
    postComment(created.postUuid, created.content, parent, 'key', session);
  const result = await save();
  assert.ok(result.ok);
  assert.equal(result.items.mine, true);
  assert.equal(result.items.body, created.content);
  assert.equal((await save(created.commentUuid)).ok, false);
});

test('작성자 UUID만 있는 댓글과 삭제된 댓글을 함께 조회한다', async (t) => {
  const comment = {
    ...created,
    createdAt: '2026-12-13T09:00:00',
    deleted: false,
    likeCount: 2,
    replyCount: 1,
  };
  t.mock.method(springFetch, 'get', async () => ({
    success: true,
    data: {
      content: [
        comment,
        {
          ...comment,
          commentUuid: '44444444-4444-4444-8444-444444444444',
          deleted: true,
          authorUuid: null,
          content: null,
        },
      ],
      hasNext: false,
    },
  }));
  const result = await getCommentPage(created.postUuid, null, 0, 'latest', session);
  assert.ok(result.ok);
  assert.equal(result.items.comments[0].mine, true);
  assert.equal(result.items.comments[0].likes, 2);
  assert.equal(result.items.comments[1].canReply, false);
});
