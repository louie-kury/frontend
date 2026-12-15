import { Suspense } from 'react';
import Link from '@/components/ui/app-link';
import { MyGate } from '@/components/molecules/my-gate';
import { FilterLink } from '@/components/molecules/filter-link';
import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { MyEmpty } from '@/components/molecules/my-empty';
import { Text, textClass } from '@/components/ui/type';
import { loadMyReports } from '@/domains/moderation/interface/actions';
import { firstQuery, withQuery } from '@/lib/query';
import { RouteSkeleton } from '@/components/templates/route-skeleton';

const targetLabels = { POST: '게시글', MEMBER: '작성자', COMMENT: '댓글·대댓글' };
const statusLabels = { RECEIVED: '접수', IN_PROGRESS: '검토 중', COMPLETED: '처리 완료' };
const receivedDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Seoul',
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ReportsLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportsLoader({ searchParams }: { searchParams: SearchParams }) {
  const query = firstQuery(await searchParams);
  const requestedPage = Number(query.page ?? 0);
  const page =
    Number.isInteger(requestedPage) && requestedPage >= 0 && requestedPage <= 2147483647
      ? requestedPage
      : 0;
  const result = await loadMyReports(page);
  const pageHref = (index: number) =>
    withQuery('/my/reports', {}, { page: index > 0 ? String(index) : undefined });

  return (
    <MyGate>
      <MyScreen title="신고 내역" lead="접수한 신고가 어떻게 처리됐는지 확인합니다.">
        {result.ok ? (
          <>
            {!result.items.content.length ? (
              <MyEmpty
                title={page ? '이 페이지에 신고 내역이 없습니다.' : '접수한 신고가 없습니다.'}
                body="커뮤니티에서 신고하면 이곳에 처리 상태가 쌓입니다."
              />
            ) : null}
            {result.items.content.map((report) => {
              const postId = report.targetType === 'POST' ? report.targetId : report.postUuid;
              return (
                <Section key={report.reportId} tone="white" className="flex flex-col gap-1 p-4">
                  <Text size="caption" tone="brand">
                    {targetLabels[report.targetType]} · {statusLabels[report.status]}
                  </Text>
                  <Text weight="medium">{report.reasonName || '신고 사유'}</Text>
                  <Text className="break-words whitespace-pre-wrap">{report.content}</Text>
                  <Text size="caption" tone="muted">
                    접수일 {receivedDate.format(new Date(report.receivedAt))}
                  </Text>
                  {report.targetDeleted ? (
                    <Text size="caption" tone="muted">
                      삭제된 대상입니다.
                    </Text>
                  ) : postId ? (
                    <Link
                      href={`/community/${postId}`}
                      className={textClass({ size: 'caption', tone: 'brand' })}
                    >
                      관련 게시글 보기
                    </Link>
                  ) : null}
                </Section>
              );
            })}
            {page > 0 || result.items.hasNext ? (
              <nav aria-label="신고 내역 페이지" className="flex justify-center gap-2">
                {page > 0 ? (
                  <FilterLink href={pageHref(page - 1)} pressed={false}>
                    이전
                  </FilterLink>
                ) : null}
                {result.items.hasNext ? (
                  <FilterLink href={pageHref(page + 1)} pressed={false}>
                    다음
                  </FilterLink>
                ) : null}
              </nav>
            ) : null}
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 py-10">
            <Text role="alert" tone="danger">
              {result.message}
            </Text>
            {result.code === '401' ? (
              <FilterLink href="/login?callbackUrl=%2Fmy%2Freports&reauth=1" pressed={false}>
                다시 로그인
              </FilterLink>
            ) : (
              <form action="/my/reports" method="get">
                {page ? <input type="hidden" name="page" value={page} /> : null}
                <button type="submit" className={textClass({ tone: 'brand' })}>
                  다시 시도
                </button>
              </form>
            )}
          </div>
        )}
      </MyScreen>
    </MyGate>
  );
}
