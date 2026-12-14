import Link from 'next/link';
import { PostCover } from './PostCover';
import type { PostSummary } from './types';

export function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link className="bc" href={`/blog/${post.slug}`}>
      <div style={{ position: 'relative' }}>
        <PostCover category={post.category} emoji={post.emoji} title={post.title} image={post.image} />
      </div>
      <div className="bd">
        <div className="d">{post.dateLabel}</div>
        <div className="t">{post.title}</div>
        <div className="s">{post.description}</div>
        <div className="mt">
          <div className="tg"><span>{post.categoryLabel.toUpperCase()}</span>{post.tags[0] && <span>{post.tags[0].toUpperCase()}</span>}</div>
          <span className="rt2">{post.readMinutes} min read</span>
        </div>
      </div>
    </Link>
  );
}
