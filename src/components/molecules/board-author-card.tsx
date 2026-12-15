import Link from '@/components/ui/app-link';
import { ProfileMark } from '@/components/atoms/profile-mark';
import { Text, textClass } from '@/components/ui/type';

export type BoardAuthorView = {
  name: string;
  photo?: string;
  clinic?: string;
  title?: string;
  field?: string;
};

export type BoardAuthorPost = {
  id: string;
  category: string;
  body: string;
  at: string;
};

export function BoardAuthorCard({
  author,
  posts,
  liked = false,
  onLike,
  onPosts,
  onReport,
}: {
  author: BoardAuthorView;
  posts: BoardAuthorPost[];
  liked?: boolean;
  onLike?: () => void;
  onPosts: () => void;
  onReport?: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <span className="flex items-center gap-2">
        <ProfileMark src={author.photo} name={author.name} size={48} />
        <Text weight="medium">{author.name}</Text>
      </span>
      {author.clinic ? <Text size="caption">{author.clinic}</Text> : null}
      {author.title ? <Text size="caption">{author.title}</Text> : null}
      {author.field ? (
        <Text size="caption" tone="muted">
          {author.field}
        </Text>
      ) : null}
      {onLike ? (
        <button
          type="button"
          aria-pressed={liked}
          onClick={onLike}
          className={`w-fit ${textClass({ size: 'caption', tone: liked ? 'accent' : 'muted', weight: liked ? 'medium' : 'regular' })}`}
        >
          {liked ? '좋아요함' : '좋아요'}
        </button>
      ) : null}
      {onReport ? (
        <button
          type="button"
          onClick={onReport}
          className={`w-fit ${textClass({ size: 'body', tone: 'accent' })}`}
        >
          유저 신고
        </button>
      ) : null}
      <button
        type="button"
        onClick={onPosts}
        className="flex items-center justify-between text-left"
      >
        <Text weight="medium">게시글</Text>
        <Text size="caption" tone="brand">
          {posts.length}
        </Text>
      </button>
      {posts.slice(0, 2).map((post) => (
        <Link key={post.id} href={`/community/${post.id}`} className="flex flex-col gap-1">
          <Text size="caption" tone="brand">
            {post.category}
          </Text>
          <Text size="caption" className="line-clamp-2">
            {post.body}
          </Text>
          <Text size="caption" tone="muted">
            {post.at}
          </Text>
        </Link>
      ))}
    </div>
  );
}
