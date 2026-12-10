import { boardNotice } from '@/domains/board/domain/catalog';
import type { ServiceNoticeView } from '@/domains/board/domain/feed';
import { BoardScreen } from '@/components/templates/board-screen';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function NoticeDetail({
  id,
  notice: remote,
}: {
  id: string;
  notice?: ServiceNoticeView | null;
}) {
  const notice = remote === undefined ? boardNotice(id) : remote;
  if (!notice) {
    return (
      <BoardScreen title="공지사항" backHref="/notices">
        <Text>공지를 찾을 수 없습니다.</Text>
      </BoardScreen>
    );
  }
  const unread = 'unread' in notice ? notice.unread : false;
  const files = 'files' in notice ? notice.files : undefined;
  return (
    <BoardScreen title="공지사항" backHref="/notices">
      <Section tone="white" className="flex flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          {unread ? (
            <span className="rounded-full bg-[#77565e] px-1.5 text-[10px] font-bold text-white">
              N
            </span>
          ) : null}
          <Text weight="bold">{notice.title}</Text>
        </div>
        <Text size="caption" tone="muted">
          {notice.author} · {notice.date}
          {notice.edited ? ' · 수정됨' : ''} · 좋아요 {notice.likes}
        </Text>
        <Text size="caption">{notice.body}</Text>
      </Section>
      {files?.length ? (
        <Section tone="white" className="flex flex-col gap-2 p-4">
          <Text weight="bold">첨부파일</Text>
          {files.map((file) => (
            <Text key={file} size="caption">
              {file}
            </Text>
          ))}
        </Section>
      ) : null}
    </BoardScreen>
  );
}
