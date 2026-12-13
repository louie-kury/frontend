import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeCommentPage, publicationNotice } from '@/domains/board/domain/comments';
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

test('답글 페이지는 첫 화면의 항목 수와 별개로 서버가 집계한 직계 답글 수를 유지한다', async (t) => {
  const reply = {
    ...created,
    commentUuid: '55555555-5555-4555-8555-555555555555',
    parentCommentUuid: created.commentUuid,
    depth: 2,
    createdAt: '2026-12-13T09:01:00',
    deleted: false,
    likeCount: 0,
    replyCount: 0,
  };
  t.mock.method(springFetch, 'get', async () => ({
    success: true,
    data: { content: [reply], hasNext: true, totalElements: 21 },
  }));
  const result = await getCommentPage(created.postUuid, created.commentUuid, 0, 'latest', session);
  assert.ok(result.ok);
  assert.equal(result.items.totalElements, 21);
  assert.equal(result.items.nextPage, 1);
  assert.equal(result.items.comments[0].parentId, created.commentUuid);
  const next = mergeCommentPage(result.items, { ...result.items, nextPage: null });
  assert.equal(next.comments.length, 1);
  assert.equal(next.totalElements, 21);
  assert.equal(publicationNotice(next, reply.commentUuid, 'latest'), '');
});

test('등록 성공 후 재조회가 비어 있으면 본문을 추가하지 않고 재등록을 방지하는 안내를 표시한다', async (t) => {
  t.mock.method(springFetch, 'post', async () => ({ success: true, data: created }));
  t.mock.method(springFetch, 'get', async () => ({
    success: true,
    data: { content: [], hasNext: false, totalElements: 0 },
  }));
  const saved = await postComment(created.postUuid, created.content, undefined, 'key', session);
  assert.ok(saved.ok);
  const result = await getCommentPage(created.postUuid, null, 0, 'latest', session);
  assert.ok(result.ok);
  const page = mergeCommentPage(undefined, result.items);
  assert.deepEqual(page.comments, []);
  assert.match(publicationNotice(null, saved.items.id, 'latest'), /목록을 불러오지 못했습니다/);
  assert.match(publicationNotice(page, saved.items.id, 'latest'), /다시 등록하지 말고/);
  assert.match(publicationNotice(page, saved.items.id, 'popular'), /목록에서 확인되지 않습니다/);
  assert.match(publicationNotice({ ...page, nextPage: 1 }, saved.items.id, 'popular'), /최신순/);
});
