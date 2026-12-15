import { likedComments, likedPosts } from '@/domains/my/domain/catalog';
import { SegmentLink } from '@/components/molecules/segment-link';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

export function MyLikes({ tab, kind }: { tab: 'like' | 'save'; kind: 'post' | 'comment' }) {
  const query = { tab, kind };
  const posts = tab === 'save' || kind === 'post';
  return (
    <MyScreen title="관심 콘텐츠" lead="좋아요를 누른 글과 저장해 둔 글입니다.">
      <SegmentedControl label="관심 콘텐츠" columns={2}>
        <SegmentLink href={withQuery('/my/likes', query, { tab: 'like' })} pressed={tab === 'like'}>
          좋아요
        </SegmentLink>
        <SegmentLink href={withQuery('/my/likes', query, { tab: 'save' })} pressed={tab === 'save'}>
          저장됨
        </SegmentLink>
      </SegmentedControl>
      {tab === 'like' ? (
        <SegmentedControl label="좋아요 종류" columns={2}>
          <SegmentLink
            href={withQuery('/my/likes', query, { kind: 'post' })}
            pressed={kind === 'post'}
          >
            게시글
          </SegmentLink>
          <SegmentLink
            href={withQuery('/my/likes', query, { kind: 'comment' })}
            pressed={kind === 'comment'}
          >
            댓글
          </SegmentLink>
        </SegmentedControl>
      ) : null}
      {posts ? (
        likedPosts.map((post) => (
          <Section key={`${tab}-${post.id}`} tone="white" className="flex flex-col gap-1 p-4">
            <Text size="caption" tone="brand">
              {post.kind}
            </Text>
            <Text weight="medium" className="truncate">
              {post.title}
            </Text>
            <Text size="caption" tone="muted">
              {post.author} · {post.at} · {post.likes}
            </Text>
          </Section>
        ))
      ) : (
        <div className="flex flex-col">
          {likedComments.map((comment) => (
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
