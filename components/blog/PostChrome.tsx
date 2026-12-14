'use client';

import { useEffect, useRef, useState } from 'react';

/** Teal reading-progress line at the very top. */
export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const art = document.querySelector<HTMLElement>('.art');
    const onScroll = () => {
      if (!art || !bar.current) return;
      const r = art.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight * 0.6)));
      bar.current.style.width = `${t * 100}%`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <div className="prog" ref={bar} aria-hidden="true" />;
}

const ICONS = {
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  in: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
  x: '<path d="M4 4l16 16M20 4 4 20"/>',
  ok: '<path d="M20 6 9 17l-5-5"/>',
};

/** "On this page" (built from the rendered headings, so ids always match) + share buttons. */
export function Toc({ title }: { title: string }) {
  const [heads, setHeads] = useState<{ id: string; text: string; level: number }[]>([]);
  const [on, setOn] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.art > h2[id], .art > h3[id]'));
    setHeads(els.map((h) => ({ id: h.id, text: h.textContent ?? '', level: h.tagName === 'H3' ? 3 : 2 })));
    const onScroll = () => {
      let idx = 0;
      els.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) idx = i; });
      setOn(idx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const url = typeof window === 'undefined' ? '' : window.location.href.split('#')[0];
  const svg = (k: keyof typeof ICONS) => <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[k] }} />;

  return (
    <aside className="toc" aria-label="On this page">
      {heads.length > 0 && <div className="h">ON THIS PAGE</div>}
      {heads.map((h, i) => (
        <a key={h.id} href={`#${h.id}`} className={`${i === on ? 'on' : ''}${h.level === 3 ? ' l3' : ''}`}>{h.text}</a>
      ))}
      <div className="sh">
        <button type="button" title={copied ? 'Copied!' : 'Copy link'} aria-label="Copy link"
          onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>
          {svg(copied ? 'ok' : 'link')}
        </button>
        <button type="button" title="Share on LinkedIn" aria-label="Share on LinkedIn"
          onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'noopener')}>
          {svg('in')}
        </button>
        <button type="button" title="Share on X" aria-label="Share on X"
          onClick={() => window.open(`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank', 'noopener')}>
          {svg('x')}
        </button>
      </div>
    </aside>
  );
}
