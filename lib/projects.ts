import fs from 'fs';
import path from 'path';
import { parseFrontmatter, fm } from './frontmatter';

export const PROJECT_STATUSES = ['Live', 'Demo video', 'Completed', 'In progress', 'Archived'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  tags: string[];
  liveUrl?: string;
  githubUrl?: string;
  videoUrl?: string;
  cover?: string;
  sleeps: boolean;
  order: number;
  date?: string;
  draft: boolean;
  featured: boolean;
  emoji?: string;
  seriesUrl?: string;
  stages?: number;
  stagesDone?: number;
  content: string; // raw markdown case study
}

// One markdown file per project. Files starting with "_" (e.g. _template.md) are ignored.
const PROJECTS_DIR = path.join(process.cwd(), 'content/projects');
const modules: Record<string, string> = Object.fromEntries(
  fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => [f, fs.readFileSync(path.join(PROJECTS_DIR, f), 'utf-8')])
);

function toStatus(value: unknown): ProjectStatus {
  const match = PROJECT_STATUSES.find((s) => s.toLowerCase() === String(value ?? '').trim().toLowerCase());
  return match ?? 'In progress';
}

const projects: Project[] = Object.entries(modules)
  .filter(([file]) => !file.startsWith('_'))
  .map(([, fileContent]) => {
    const { data, content } = parseFrontmatter(fileContent as string);
    return {
      slug: fm.str(data.slug) ?? '',
      title: fm.str(data.title) ?? '',
      tagline: fm.str(data.tagline) ?? '',
      status: toStatus(data.status),
      tags: fm.list(data.tags),
      liveUrl: fm.str(data.liveUrl),
      githubUrl: fm.str(data.githubUrl),
      videoUrl: fm.str(data.videoUrl),
      cover: fm.str(data.cover),
      sleeps: fm.bool(data.sleeps),
      order: fm.num(data.order, Number.MAX_SAFE_INTEGER),
      date: fm.str(data.date),
      draft: fm.bool(data.draft),
      featured: fm.bool(data.featured),
      emoji: fm.str(data.emoji),
      seriesUrl: fm.str(data.seriesUrl),
      stages: data.stages === undefined ? undefined : fm.num(data.stages, 0),
      stagesDone: data.stagesDone === undefined ? undefined : fm.num(data.stagesDone, 0),
      content,
    };
  })
  .filter((p) => p.slug && !p.draft);

// Sort by `order` ascending, then newest date first
export const allProjects = projects.sort((a, b) => {
  if (a.order !== b.order) return a.order - b.order;
  return new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime();
});

export function getProject(slug: string | undefined): Project | undefined {
  return allProjects.find((p) => p.slug === slug);
}

// ── Demo video URL → embed ──────────────────────────────────────────────────

export type VideoEmbed =
  | { kind: 'iframe'; src: string }
  | { kind: 'file'; src: string }
  | { kind: 'link'; src: string };

export function getVideoEmbed(rawUrl: string): VideoEmbed {
  const url = rawUrl.trim();

  // Direct video files
  if (/\.(mp4|webm)(\?.*)?(#.*)?$/i.test(url)) return { kind: 'file', src: url };

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { kind: 'link', src: url };
  }
  const host = parsed.hostname.replace(/^(www\.|m\.)/, '');

  // YouTube: watch?v=, youtu.be/, shorts/, embed/
  let ytId: string | null = null;
  if (host === 'youtu.be') {
    ytId = parsed.pathname.slice(1).split('/')[0];
  } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (parsed.pathname === '/watch') ytId = parsed.searchParams.get('v');
    else {
      const m = parsed.pathname.match(/^\/(shorts|embed|live)\/([^/?#]+)/);
      if (m) ytId = m[2];
    }
  }
  if (ytId) return { kind: 'iframe', src: `https://www.youtube-nocookie.com/embed/${ytId}` };

  // Loom: /share/<id> or /embed/<id>
  if (host === 'loom.com') {
    const m = parsed.pathname.match(/^\/(share|embed)\/([a-zA-Z0-9]+)/);
    if (m) return { kind: 'iframe', src: `https://www.loom.com/embed/${m[2]}` };
  }

  // Google Drive: /file/d/<id>/view or open?id=<id>
  if (host === 'drive.google.com') {
    const m = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    const id = m?.[1] ?? parsed.searchParams.get('id');
    if (id) return { kind: 'iframe', src: `https://drive.google.com/file/d/${id}/preview` };
  }

  return { kind: 'link', src: url };
}
