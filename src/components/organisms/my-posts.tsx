import { myComments, myPosts, type MyPost } from '@/domains/my/domain/catalog';
import { FilterLink } from '@/components/molecules/filter-link';
import { SegmentLink } from '@/components/molecules/segment-link';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

export function MyPosts({
  tab,
  filter,
  posts,
  error = '',
}: {
  tab: 'post' | 'comment';
  filter: 'all' | 'draft';
  posts: MyPost[];
  error?: string;
}) {
  const query = { tab, filter };
  const visible = filter === 'draft' ? myPosts.filter((post) => post.draft) : posts;
  return (
    <MyScreen title="내가 쓴 글" lead="게시글과 댓글, 아직 올리지 않은 임시저장입니다.">
      <SegmentedControl label="내가 쓴 글 종류" columns={2}>
        <SegmentLink href={withQuery('/my/posts', query, { tab: 'post' })} pressed={tab === 'post'}>
          게시글
        </SegmentLink>
        <SegmentLink
          href={withQuery('/my/posts', query, { tab: 'comment' })}
          pressed={tab === 'comment'}
        >
          댓글
        </SegmentLink>
      </SegmentedControl>
      {tab === 'post' ? (
        <>
          <div className="flex gap-2">
            <FilterLink
              href={withQuery('/my/posts', query, { filter: 'all' })}
              pressed={filter === 'all'}
            >
              전체
            </FilterLink>
            <FilterLink
              href={withQuery('/my/posts', query, { filter: 'draft' })}
              pressed={filter === 'draft'}
            >
              임시저장
            </FilterLink>
          </div>
          {error && filter === 'all' ? (
            <Text tone="muted" className="py-10 text-center">
              {error}
            </Text>
          ) : null}
          {(error && filter === 'all' ? [] : visible).map((post) => (
            <Section key={post.id} tone="white" className="flex flex-col gap-1 p-4">
              <Text size="caption" tone="brand">
                {post.draft ? '임시저장' : post.kind}
              </Text>
              <Text weight="medium" className="truncate">
                {post.title}
              </Text>
              <Text size="caption" tone="muted">
                {post.author} · {post.at} · {post.likes}
              </Text>
            </Section>
          ))}
          <Text size="caption" tone="muted">
            임시저장한 글은 3일동안만 보관됩니다.
          </Text>
        </>
      ) : (
        <div className="flex flex-col">
          {myComments.map((comment) => (
            <article key={comment.id} className="border-b border-[#e6d8d2] py-4">
              <p className="text-[13px] leading-5 text-[#8d7266]">
                <span className="font-medium text-[#4e3b3d]">{comment.author}</span>
                <span> · {comment.at}</span>
              </p>
              <p className="mt-1 truncate text-[15px] leading-6 text-[#4e3b3d]">{comment.text}</p>
              <p className="mt-1 truncate text-[13px] leading-5 text-[#8d7266]">{comment.source}</p>
            </article>
          ))}
        </div>
      )}
    </MyScreen>
  );
}
