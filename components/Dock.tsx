'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toggleTheme } from './theme';

const ICONS: Record<string, string> = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  blog: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
  proj: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  bm: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
  exp: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
};

type Item = { k: string; label: string; href?: string; soon?: boolean };
const ITEMS: (Item | 'sep')[] = [
  { k: 'home', label: 'Home', href: '/' },
  { k: 'blog', label: 'Blog', href: '/blog' },
  { k: 'proj', label: 'Projects', href: '/projects' },
  { k: 'yt', label: 'YouTube · soon', href: '/youtube', soon: true },
  { k: 'bm', label: 'Bookmarks · soon', href: '/bookmarks', soon: true },
  { k: 'exp', label: 'About & Experience', href: '/about' },
  { k: 'mail', label: 'Contact', href: '/contact' },
  'sep',
  { k: 'moon', label: 'Theme' },
];

function isActive(href: string, path: string) {
  return href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
}

const BASE = 44, MAX = 72, RANGE = 140;

export function Dock() {
  const path = usePathname() ?? '/';
  const router = useRouter();
  const dockRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const [hot, setHot] = useState<string | null>(null);
  const hotRef = useRef<string | null>(null);
  hotRef.current = hot;

  // macOS-style magnification (desktop pointers only)
  useEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;
    const els = Array.from(dock.querySelectorAll<HTMLElement>('.item'));
    const cur = els.map(() => BASE);
    let mouseX: number | null = null;
    let raf = 0;
    const fine = matchMedia('(hover: hover) and (min-width: 561px)');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const move = (e: MouseEvent) => (mouseX = e.clientX);
    const leave = () => { mouseX = null; setHot(null); };
    dock.addEventListener('mousemove', move);
    dock.addEventListener('mouseleave', leave);
    const tick = () => {
      if (fine.matches && !reduce.matches) {
        els.forEach((el, i) => {
          let t = BASE;
          if (mouseX !== null) {
            const r = el.getBoundingClientRect();
            const d = Math.abs(mouseX - (r.left + r.width / 2));
            t = BASE + (MAX - BASE) * Math.max(0, Math.cos((Math.min(d / RANGE, 1) * Math.PI) / 2));
          }
          cur[i] += (t - cur[i]) * 0.22;
          el.style.width = el.style.height = cur[i].toFixed(2) + 'px';
          const lift = el.dataset.k === hotRef.current ? -((cur[i] - BASE) * 0.35 + 4) : 0;
          el.style.transform = `translateY(${lift}px)`;
        });
      } else {
        els.forEach((el) => { el.style.width = el.style.height = ''; el.style.transform = ''; });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      dock.removeEventListener('mousemove', move);
      dock.removeEventListener('mouseleave', leave);
    };
  }, []);

  // While reading a post, hide on scroll down and show again on scroll up
  const reading = /^\/blog\/[^/]+$/.test(path) && !['/blog/feedback', '/blog/subscription'].includes(path);
  useEffect(() => {
    setHidden(false);
    if (!reading) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 300) setHidden(true);
      else if (y < last - 6) setHidden(false);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reading, path]);

  const bounce = (el: HTMLElement) => {
    el.classList.remove('bounce');
    void el.offsetWidth;
    el.classList.add('bounce');
  };

  return (
    <div className={`dock-wrap${hidden ? ' hide' : ''}`}>
      <nav className="dock" ref={dockRef} aria-label="Main">
        {ITEMS.map((it, i) => {
          if (it === 'sep') return <span key={`sep${i}`} className="sep" />;
          const svg = <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[it.k] }} />;
          const cls = `item${it.href && isActive(it.href, path) ? ' active' : ''}${hot === it.k ? ' hot' : ''}`;
          const common = {
            className: cls,
            'data-k': it.k,
            onMouseEnter: () => setHot(it.k),
            onTouchStart: () => { setHot(it.k); setTimeout(() => setHot((h) => (h === it.k ? null : h)), 700); },
          };
          const inner = (<>{svg}<span className="lbl">{it.label}</span>{it.soon && <span className="soon" />}</>);
          if (!it.href) {
            return (
              <button key={it.k} type="button" aria-label="Toggle dark mode" {...common}
                onClick={(e) => { bounce(e.currentTarget); toggleTheme(); }}>
                {inner}
              </button>
            );
          }
          return (
            <Link key={it.k} href={it.href} aria-label={it.label} {...common}
              aria-current={isActive(it.href, path) ? 'page' : undefined}
              onClick={(e) => { bounce(e.currentTarget); }}
              onMouseDown={() => router.prefetch(it.href!)}>
              {inner}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
