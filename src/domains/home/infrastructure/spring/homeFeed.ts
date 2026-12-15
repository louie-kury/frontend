import { matchApiUrl } from '@/config/apiuri';
import { formatPostedAt } from '@/domains/board/domain/feed';
import type { HomeArticle, HomeFeed, HomeShare } from '@/domains/home/domain/feed';
import { springFetch } from '@/lib/fetchClients';

const SHARE_BOARD = '상담공유';
const HOT_BOARD = '궁금증';
const COLUMN_BOARD = '수의사칼럼';

type NamedBoard = { boardUuid?: string; name?: string };
type PostRow = {
  postUuid?: string;
  title?: string;
  content?: string;
  createdAt?: string;
  category?: { name?: string } | null;
};

export async function loadHomeFeed(): Promise<HomeFeed> {
  const boards = await loadBoards();
  const [shares, questions, columns] = await Promise.all([
    loadShares(boards),
    loadArticles(boards, HOT_BOARD, 'popular'),
    loadArticles(boards, COLUMN_BOARD, 'latest'),
  ]);
  return {
    shares: shares.items,
    questions: questions.items,
    columns: columns.items,
    shareMessage: shares.ok ? '' : '공유된 상담을 불러오지 못했습니다.',
    questionMessage: sectionMessage(questions, '궁금증을 불러오지 못했습니다.'),
    columnMessage: sectionMessage(columns, '수의사 칼럼을 불러오지 못했습니다.'),
  };
}

export async function publishConsultationShare(input: {
  token: string;
  symptom: string;
  method: string;
  consultedOn: string;
  note: string;
}) {
  const boards = await loadBoards();
  const board = boards.find((item) => item.name === SHARE_BOARD);
  if (!board?.boardUuid) {
    return { ok: false as const, message: '상담 공유 게시판이 없습니다.' };
  }
  const consulted = input.consultedOn.replaceAll('-', '.');
  const response = await springFetch.post<{ postUuid?: string }>(
    matchApiUrl.board.posts,
    {
      boardUuid: board.boardUuid,
      title: input.symptom.slice(0, 40),
      content: [input.method, consulted, input.note].filter(Boolean).join('\n'),
    },
    { headers: { Authorization: `Bearer ${input.token}` }, timeout: 8000 },
  );
  if (!response.success) {
    return { ok: false as const, message: response.message || '상담을 공유하지 못했습니다.' };
  }
  return { ok: true as const };
}

function sectionMessage(result: { ok: boolean; missing: boolean }, failure: string) {
  if (result.missing || result.ok) return '';
  return failure;
}

async function loadBoards() {
  const response = await springFetch.get<NamedBoard[]>(matchApiUrl.board.boards, { timeout: 8000 });
  if (!response.success || !Array.isArray(response.data)) return [];
  return response.data.filter((item) => item?.boardUuid && item.name);
}

async function loadShares(boards: NamedBoard[]) {
  const loaded = await loadRows(boards, SHARE_BOARD, 'latest');
  return {
    ...loaded,
    items: loaded.rows.map(toShare).filter((item): item is HomeShare => Boolean(item)),
  };
}

async function loadArticles(boards: NamedBoard[], name: string, sort: 'latest' | 'popular') {
  const loaded = await loadRows(boards, name, sort);
  return {
    ok: loaded.ok,
    missing: loaded.missing,
    items: loaded.rows
      .map((row) => toArticle(row, name))
      .filter((item): item is HomeArticle => Boolean(item)),
  };
}

async function loadRows(boards: NamedBoard[], name: string, sort: 'latest' | 'popular') {
  const board = boards.find((item) => item.name === name);
  if (!board?.boardUuid) return { ok: true, missing: true, rows: [] as PostRow[] };
  const response = await springFetch.get<unknown>(matchApiUrl.board.posts, {
    timeout: 8000,
    params: { boardUuid: board.boardUuid, page: 0, size: 6, sort },
  });
  if (!response.success) return { ok: false, missing: false, rows: [] as PostRow[] };
  const rows = contentOf(response.data);
  if (name === HOT_BOARD) return { ok: true, missing: false, rows };
  return { ok: true, missing: false, rows: await withContent(rows) };
}

async function withContent(rows: PostRow[]) {
  return Promise.all(
    rows.map(async (row) => {
      if (!row.postUuid || row.content) return row;
      const response = await springFetch.get<PostRow>(matchApiUrl.board.post(row.postUuid), {
        timeout: 8000,
      });
      if (!response.success || !response.data?.content) return row;
      return { ...row, content: response.data.content };
    }),
  );
}

function contentOf(value: unknown): PostRow[] {
  if (!value || typeof value !== 'object' || !('content' in value)) return [];
  const content = (value as { content?: unknown }).content;
  return Array.isArray(content) ? (content as PostRow[]) : [];
}

function toShare(row: PostRow): HomeShare | null {
  if (!row.postUuid || !row.title) return null;
  const lines = (row.content ?? '').split('\n');
  const method = lines[0]?.trim() ?? '';
  const date = /^\d{4}\.\d{2}\.\d{2}$/.test(lines[1]?.trim() ?? '') ? lines[1].trim() : '';
  const note = (date ? lines.slice(2) : lines.slice(1)).join('\n').trim();
  return {
    id: row.postUuid,
    symptom: row.title,
    method,
    date,
    note,
    at: formatPostedAt(row.createdAt ?? ''),
  };
}

function toArticle(row: PostRow, fallback: string): HomeArticle | null {
  if (!row.postUuid || !row.title) return null;
  const category = row.category?.name?.trim();
  return {
    id: row.postUuid,
    title: row.title,
    body: (row.content ?? '').trim(),
    at: formatPostedAt(row.createdAt ?? ''),
    meta: [category || fallback, formatPostedAt(row.createdAt ?? '')].filter(Boolean).join(' · '),
  };
}
