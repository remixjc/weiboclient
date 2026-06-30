import { Heart, MessageCircle, MoreHorizontal, Repeat2, Share2, ShieldCheck } from "lucide-react";
import type { WeiboPost } from "../../types/weibo";
import { formatCompactNumber, formatRelativeTime } from "../../utils/time";

interface PostCardProps {
  post: WeiboPost;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <article className="post-card">
      <header className="post-header">
        <img className="avatar" src={post.author.avatarUrl} alt={post.author.name} />
        <div className="post-author">
          <div>
            <strong>{post.author.name}</strong>
            {post.author.verified ? <ShieldCheck size={15} /> : null}
          </div>
          <span>
            @{post.author.handle} · {formatRelativeTime(post.createdAt)} · {post.source}
          </span>
        </div>
        <button className="icon-button" type="button" title="更多">
          <MoreHorizontal size={18} />
        </button>
      </header>

      <p className="post-text">{post.text}</p>

      {post.images.length ? (
        <div className={post.images.length > 1 ? "image-grid multi" : "image-grid"}>
          {post.images.map((image) => (
            <img key={image} src={image} alt="" />
          ))}
        </div>
      ) : null}

      <footer className="post-actions">
        <button type="button">
          <Repeat2 size={18} />
          {formatCompactNumber(post.repostsCount)}
        </button>
        <button type="button">
          <MessageCircle size={18} />
          {formatCompactNumber(post.commentsCount)}
        </button>
        <button className={post.liked ? "is-liked" : ""} type="button">
          <Heart size={18} />
          {formatCompactNumber(post.likesCount)}
        </button>
        <button type="button" title="分享">
          <Share2 size={18} />
        </button>
      </footer>
    </article>
  );
}
