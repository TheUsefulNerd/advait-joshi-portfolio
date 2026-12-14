import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const CONTENT = path.join(process.cwd(), 'content');

function readYaml(file: string): Record<string, unknown> {
  const raw = fs.readFileSync(path.join(CONTENT, file), 'utf-8');
  return matter(raw).data as Record<string, unknown>;
}

function str(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return v === undefined || v === null ? '' : String(v);
}

// ── Updates ──────────────────────────────────────────────────────────────────

const COLORS: Record<string, string> = {
  mint: '#d6f5ef',
  peach: '#ffe1cc',
  lilac: '#e5e3ff',
  sky: '#dbeafe',
  lemon: '#fff1b8',
  rose: '#ffd6dc',
};

export interface Update {
  id: string; // anchor on /about, e.g. u-2026-12-01-site-launch
  date: string; // YYYY-MM-DD
  monthOnly: boolean; // show "Jul 2026" instead of the full date
  icon: string;
  color: string; // css colour
  title: string;
  text: string;
  link?: string;
  linkText: string;
}

function updateId(date: string, title: string): string {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return `u-${date}-${slug}`;
}

export function getUpdates(): Update[] {
  const list = (readYaml('updates.md').updates as Record<string, unknown>[] | undefined) ?? [];
  return list
    .map((u) => ({
      id: updateId(str(u.date), str(u.title)),
      date: str(u.date),
      monthOnly: u.monthOnly === true,
      icon: str(u.icon) || '📌',
      color: COLORS[str(u.color)] ?? (str(u.color) || COLORS.mint),
      title: str(u.title),
      text: str(u.text),
      link: str(u.link) || undefined,
      linkText: str(u.linkText) || 'Read more',
    }))
    .filter((u) => u.title)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** "12 Dec 2026", or "Jul 2026" when monthOnly */
export function formatUpdateDate(date: string, monthOnly = false): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-GB', { ...(monthOnly ? {} : { day: 'numeric' }), month: 'short', year: 'numeric', timeZone: 'UTC' });
}

// ── Bookmarks ────────────────────────────────────────────────────────────────

export type BookmarkKind = 'article' | 'book' | 'paper' | 'video' | 'tool';
export type BookmarkStatus = 'reading' | 'want' | 'done';

export interface Bookmark {
  title: string;
  source: string;
  url: string;
  kind: BookmarkKind;
  status: BookmarkStatus;
  note: string;
  date: string;
}

export interface ReadingNow {
  title: string;
  by: string;
  kind: BookmarkKind;
  progress: number;
  progressText: string;
  url: string;
  cover: string;
}

const KINDS: BookmarkKind[] = ['article', 'book', 'paper', 'video', 'tool'];
const STATUSES: BookmarkStatus[] = ['reading', 'want', 'done'];
const COVERS: Record<string, string> = {
  teal: 'linear-gradient(160deg,#0e7490,#14b8a6)',
  slate: 'linear-gradient(160deg,#1e293b,#475569)',
  peach: 'linear-gradient(160deg,#c2410c,#fb923c)',
  lilac: 'linear-gradient(160deg,#4338ca,#818cf8)',
};

export function getBookmarks(): { reading: ReadingNow[]; items: Bookmark[] } {
  const data = readYaml('bookmarks.md');
  const reading = ((data.reading as Record<string, unknown>[] | undefined) ?? []).map((r) => ({
    title: str(r.title),
    by: str(r.by),
    kind: (KINDS.includes(str(r.kind) as BookmarkKind) ? str(r.kind) : 'book') as BookmarkKind,
    progress: Math.max(0, Math.min(100, Number(r.progress) || 0)),
    progressText: str(r.progressText),
    url: str(r.url),
    cover: COVERS[str(r.cover)] ?? COVERS.teal,
  }));
  const items = ((data.items as Record<string, unknown>[] | undefined) ?? [])
    .map((b) => ({
      title: str(b.title),
      source: str(b.source),
      url: str(b.url),
      kind: (KINDS.includes(str(b.kind) as BookmarkKind) ? str(b.kind) : 'article') as BookmarkKind,
      status: (STATUSES.includes(str(b.status) as BookmarkStatus) ? str(b.status) : 'want') as BookmarkStatus,
      note: str(b.note),
      date: str(b.date).slice(0, 7),
    }))
    .filter((b) => b.title);
  return { reading, items };
}

/** "Dec 2026" from "2026-12" */
export function formatMonth(ym: string): string {
  const d = new Date(`${ym}-01T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return ym;
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}
