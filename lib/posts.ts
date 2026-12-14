import fs from 'fs';
import path from 'path';
import { parseFrontmatter, fm } from './frontmatter';

/** Blog categories, in the order the pills show them. */
export const CATEGORIES = [
  { key: 'tech', label: 'Tech', emoji: '🧠' },
  { key: 'life', label: 'Lifestyle', emoji: '☕' },
  { key: 'groom', label: 'Grooming', emoji: '🪒' },
  { key: 'de', label: 'Germany', emoji: '🥨' },
  { key: 'yt', label: 'From YouTube', emoji: '▶️' },
  { key: 'plan', label: 'Plans', emoji: '🗺️' },
] as const;
export type CategoryKey = (typeof CATEGORIES)[number]['key'];

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  category: CategoryKey;
  categoryLabel: string;
  emoji: string;
  pinned: boolean;
  readMinutes: number;
  content: string; // raw markdown body
  image?: string; // cover image (frontmatter `image:`); otherwise a generated cover is shown
}

const POSTS_DIR = path.join(process.cwd(), 'content/posts');

function toCategory(value: string | undefined): (typeof CATEGORIES)[number] {
  const v = (value ?? '').trim().toLowerCase();
  return CATEGORIES.find((c) => c.key === v || c.label.toLowerCase() === v) ?? CATEGORIES[0];
}

function readMinutes(markdown: string): number {
  const words = markdown.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function load(): Post[] {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  return files
    .map((file) => {
      const { data, content } = parseFrontmatter(fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8'));
      const cat = toCategory(fm.str(data.category));
      return {
        slug: fm.str(data.slug) ?? file.replace(/\.md$/, ''),
        title: fm.str(data.title) ?? '',
        description: fm.str(data.description) ?? '',
        date: fm.str(data.date) ?? '',
        tags: fm.list(data.tags),
        category: cat.key,
        categoryLabel: cat.label,
        emoji: fm.str(data.emoji) ?? cat.emoji,
        pinned: fm.bool(data.pinned),
        readMinutes: readMinutes(content),
        content,
        image: fm.str(data.image),
      };
    })
    .filter((p) => p.slug)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

let cache: Post[] | null = null;
export function getAllPosts(): Post[] {
  if (!cache || process.env.NODE_ENV === 'development') cache = load();
  return cache;
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** "Jul 3, 2026" */
export function formatDate(date: string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

/** Headings (## and ###) for the "On this page" list. Ids match rehype-slug. */
export function getHeadings(markdown: string): { id: string; title: string; level: number }[] {
  const out: { id: string; title: string; level: number }[] = [];
  const seen = new Map<string, number>();
  const body = markdown.replace(/```[\s\S]*?```/g, '');
  for (const m of body.matchAll(/^(#{2,3})\s+(.+?)\s*#*\s*$/gm)) {
    const title = m[2].replace(/[*_`]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').trim();
    let id = title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .trim()
      .replace(/\s/g, '-');
    const n = seen.get(id) ?? 0;
    seen.set(id, n + 1);
    if (n) id = `${id}-${n}`;
    out.push({ id, title, level: m[1].length });
  }
  return out;
}
