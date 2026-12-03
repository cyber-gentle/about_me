import { useEffect, useRef } from 'react';
import { Icon } from '@/components/Icon';
import type { WritingPostItem } from '@/lib/content-types';

type ArticleDrawerProps = {
  post: WritingPostItem | null;
  posts: WritingPostItem[];
  onClose: () => void;
  onSelectPost: (post: WritingPostItem) => void;
};

export function ArticleDrawer(props: ArticleDrawerProps) {
  if (!props.post) return null;
  return <ArticleDrawerDialog {...props} post={props.post} />;
}

function ArticleDrawerDialog({
  post,
  posts,
  onClose,
  onSelectPost,
}: {
  post: WritingPostItem;
  posts: WritingPostItem[];
  onClose: () => void;
  onSelectPost: (post: WritingPostItem) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      prevFocused?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }
  }, [post.id]);

  const handleScroll = () => {
    const el = scrollRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;
    const max = el.scrollHeight - el.clientHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 1;
    bar.style.transform = `scaleX(${ratio})`;
  };

  const blocks = (post.body?.trim() || post.text)
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  const localPosts = posts.filter((item) => {
    const u = item.url?.trim() || '';
    return !u || u.startsWith('#');
  });
  const currentIdx = localPosts.findIndex((p) => p.id === post.id);
  const nextPost =
    localPosts.length > 1 && currentIdx !== -1
      ? localPosts[(currentIdx + 1) % localPosts.length]
      : null;

  return (
    <div
      className="reader-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="reader-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-article-title"
      >
        <div className="reader-progress-track" aria-hidden="true">
          <div className="reader-progress-bar" ref={progressRef} />
        </div>

        <header className="reader-head">
          <div className="reader-meta">
            <span>{post.cat}</span>
            <span>
              {post.date} · {post.read}
            </span>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="reader-close"
            onClick={onClose}
            aria-label="Close article"
          >
            <Icon name="x" size={16} />
            <span>Esc</span>
          </button>
        </header>

        <div className="reader-scroll" ref={scrollRef} onScroll={handleScroll}>
          <article className="reader-article">
            <h2 id="reader-article-title">{post.title}</h2>
            <p className="reader-lead">{post.text}</p>

            <div className="reader-body">
              {blocks.map((block, i) => {
                if (block.startsWith('## ')) {
                  return <h3 key={i}>{block.slice(3).trim()}</h3>;
                }
                if (block.startsWith('> ')) {
                  return (
                    <blockquote key={i}>
                      {block.replace(/^>\s*/gm, '')}
                    </blockquote>
                  );
                }
                return <p key={i}>{block}</p>;
              })}
            </div>

            {nextPost && (
              <div className="reader-next">
                <span>Next essay</span>
                <button
                  type="button"
                  className="reader-next-btn"
                  onClick={() => onSelectPost(nextPost)}
                >
                  <strong>{nextPost.title}</strong>
                  <Icon name="arrow" size={18} />
                </button>
              </div>
            )}
          </article>
        </div>
      </aside>
    </div>
  );
}
