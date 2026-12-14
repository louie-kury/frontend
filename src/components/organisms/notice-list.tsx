import Link from '@/components/ui/app-link';
import { boardNotices, type NoticeKind } from '@/domains/board/domain/catalog';
import type { ServiceNoticeView } from '@/domains/board/domain/feed';
import { SegmentLink } from '@/components/molecules/segment-link';
import { BoardScreen } from '@/components/templates/board-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

const placeholder: Record<NoticeKind, string> = {
  service: '제목, 내용을 검색하세요.',
  hospital: '제목, 내용, 병원명을 검색하세요.',
};

export function NoticeList({
  kind,
  keyword,
  serviceNotices,
  serviceError = '',
}: {
  kind: NoticeKind;
  keyword: string;
  serviceNotices: ServiceNoticeView[];
  serviceError?: string;
}) {
  const items =
    kind === 'service'
      ? serviceNotices.filter((notice) => {
          if (!keyword) return true;
          return (
            notice.title.includes(keyword) ||
            notice.body.includes(keyword) ||
            notice.author.includes(keyword)
          );
        })
      : boardNotices.filter((notice) => {
          if (notice.kind !== kind) return false;
          if (!keyword) return true;
          return (
            notice.title.includes(keyword) ||
            notice.body.includes(keyword) ||
            notice.author.includes(keyword)
          );
        });
  return (
    <BoardScreen title="공지사항">
      <SegmentedControl label="공지 구분" columns={2}>
        <SegmentLink
          href={withQuery('/notices', {}, { kind: 'hospital' })}
          pressed={kind === 'hospital'}
        >
          병원 공지
        </SegmentLink>
        <SegmentLink
          href={withQuery('/notices', {}, { kind: 'service' })}
          pressed={kind === 'service'}
        >
          서비스 공지
        </SegmentLink>
      </SegmentedControl>
      <form action="/notices" className="flex gap-2">
        <input
          name="q"
          defaultValue={keyword}
          placeholder={placeholder[kind]}
          aria-label={placeholder[kind]}
          className="h-11 min-w-0 flex-1 rounded-xl bg-white px-3 text-sm"
        />
        <input type="hidden" name="kind" value={kind} />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-[#f0e5e1] px-3 text-xs font-bold text-[#77565e]"
        >
          검색
        </button>
      </form>
      {kind === 'service' && serviceError ? (
        <Text className="py-16 text-center">{serviceError}</Text>
      ) : items.length === 0 ? (
        <Text className="py-16 text-center">검색된 글이 없습니다.</Text>
      ) : (
        items.map((notice) => (
          <Link key={notice.id} href={`/notices/${notice.id}`}>
            <Section tone="white" className="flex flex-col gap-1 p-4">
              <div className="flex items-center gap-2">
                {'unread' in notice && notice.unread ? (
                  <span className="rounded-full bg-[#77565e] px-1.5 text-[10px] font-bold text-white">
                    N
                  </span>
                ) : null}
                <Text weight="medium" className="truncate">
                  {notice.title}
                </Text>
              </div>
              <Text size="caption" tone="muted" className="truncate">
                {notice.summary}
              </Text>
              <Text size="caption" tone="muted">
                {notice.author} · {notice.date}
                {notice.edited ? ' · 수정됨' : ''} · 좋아요 {notice.likes}
              </Text>
            </Section>
          </Link>
        ))
      )}
    </BoardScreen>
  );
}
