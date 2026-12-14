'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toggleTheme } from '../theme';
import { PostCard } from './PostCard';
import { PostCover } from './PostCover';
import type { PostSummary } from './types';

const PAGE = 9;

export function BlogIndex({ posts, categories }: { posts: PostSummary[]; categories: { key: string; label: string }[] }) {
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const searchRef = useRef<HTMLInputElement>(null);

  // Deep links like /blog?cat=tech
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('cat');
    if (c && categories.some((x) => x.key === c)) setCat(c);
  }, [categories]);

  const featured = posts[0];
  const filtering = cat !== 'all' || q.trim() !== '';
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return posts.filter((p, i) => {
      if (!filtering && i === 0) return false; // the newest post is already featured above
      if (cat !== 'all' && p.category !== cat) return false;
      if (!needle) return true;
      return `${p.title} ${p.description} ${p.tags.join(' ')} ${p.categoryLabel}`.toLowerCase().includes(needle);
    });
  }, [posts, cat, q, filtering]);
  const count = filtering ? list.length : posts.length;

  return (
    <>
      <div className="bw">
        <header className="bh">
          <div className="bn">
            <Link className="lg" href="/"><i>a</i>advaitszone</Link>
            <div className="rt">
              <button className="ib" type="button" title="Search" aria-label="Search posts" aria-expanded={searchOpen}
                onClick={() => { setSearchOpen((o) => !o); setTimeout(() => searchRef.current?.focus(), 0); }}>
                <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
              </button>
              <button className="ib" type="button" title="Theme" aria-label="Toggle dark mode" onClick={toggleTheme}>
                <svg viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>
              </button>
              <a className="sb" href="#loop">Subscribe</a>
            </div>
          </div>
          <div className={`srch${searchOpen ? ' on' : ''}`}>
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search posts…" aria-label="Search posts" />
          </div>
          <div className="bt">
            <h1>Blog</h1>
            <p>Notes on tech, life, Germany and everything in between. Written by me, for future me, and for you.</p>
          </div>
        </header>
        {featured && (
          <Link className="ftd" href={`/blog/${featured.slug}`}>
            <PostCover category={featured.category} emoji={featured.emoji} title={featured.title} image={featured.image} />
            <div className="tx">
              <span className="fl">LATEST</span>
              <div className="d">{featured.dateLabel} <span className="rt2">{featured.readMinutes} min read</span></div>
              <div className="t">{featured.title}</div>
              <div className="s">{featured.description}</div>
              <div className="tg"><span>{featured.categoryLabel.toUpperCase()}</span>{featured.tags[0] && <span>{featured.tags[0].toUpperCase()}</span>}</div>
            </div>
          </Link>
        )}
      </div>

      <div className="fb">
        <div className="pills" role="group" aria-label="Filter by category">
          <button type="button" className={cat === 'all' ? 'on' : ''} onClick={() => setCat('all')} aria-pressed={cat === 'all'}>
            All <b>{posts.length}</b>
          </button>
          {categories.map((c) => (
            <button type="button" key={c.key} className={cat === c.key ? 'on' : ''} onClick={() => setCat(c.key)} aria-pressed={cat === c.key}>
              {c.label} <b>{posts.filter((p) => p.category === c.key).length}</b>
            </button>
          ))}
        </div>
        <span className="cnt" aria-live="polite">{count} post{count === 1 ? '' : 's'}</span>
      </div>

      <div className="grid">
        {list.slice(0, shown).map((p) => <PostCard key={p.slug} post={p} />)}
        <div className="empty" style={{ display: list.length ? 'none' : 'block' }}>
          {filtering ? 'No posts here yet. They\u2019re on the way ✍️' : 'More posts are on the way ✍️'}
        </div>
      </div>
      {list.length > shown && (
        <div className="lm"><button type="button" onClick={() => setShown((s) => s + PAGE)}>Load more ↓</button></div>
      )}
    </>
  );
}
