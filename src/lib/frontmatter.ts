// Lightweight frontmatter parser for the browser, shared by posts and projects.
// Supports `key: value` lines with quoted strings, inline arrays (`[a, "b"]`),
// booleans and plain numbers. Lines starting with `#` are comments.

export type FrontmatterValue = string | number | boolean | string[];

export interface ParsedMarkdown {
  data: Record<string, FrontmatterValue>;
  content: string;
}

const FRONTMATTER_RE = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function unquote(value: string): string {
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function parseFrontmatter(markdown: unknown): ParsedMarkdown {
  // Defensive check to ensure we always have a string, even if Vite loaders act weirdly
  const rawText =
    typeof markdown === 'string'
      ? markdown
      : String((markdown as { default?: unknown })?.default ?? markdown ?? '');

  // Strip a leading byte-order mark (U+FEFF) if the file has one
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;

  // Frontmatter must be the very first thing in the file
  const match = text.match(FRONTMATTER_RE);
  if (!match) return { data: {}, content: text };

  const content = text.slice(match[0].length).trim();
  const data: Record<string, FrontmatterValue> = {};

  match[1].split(/\r?\n/).forEach((line) => {
    if (line.trim().startsWith('#')) return;
    const splitIndex = line.indexOf(':');
    if (splitIndex === -1) return;

    const key = line.slice(0, splitIndex).trim();
    if (!key) return;
    const raw = line.slice(splitIndex + 1).trim();
    const isQuoted = unquote(raw) !== raw;
    const value = unquote(raw);

    if (!isQuoted && value.startsWith('[') && value.endsWith(']')) {
      data[key] = value
        .slice(1, -1)
        .split(',')
        .map((v) => unquote(v.trim()))
        .filter(Boolean);
    } else if (!isQuoted && value === 'true') {
      data[key] = true;
    } else if (!isQuoted && value === 'false') {
      data[key] = false;
    } else if (!isQuoted && /^-?\d+(\.\d+)?$/.test(value)) {
      data[key] = Number(value);
    } else {
      data[key] = value;
    }
  });

  return { data, content };
}

/** Helpers to read typed values out of parsed frontmatter. */
export const fm = {
  str(v: FrontmatterValue | undefined): string | undefined {
    if (v === undefined || v === '') return undefined;
    return String(v);
  },
  list(v: FrontmatterValue | undefined): string[] {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string' && v) return [v];
    return [];
  },
  bool(v: FrontmatterValue | undefined): boolean {
    return v === true;
  },
  num(v: FrontmatterValue | undefined, fallback: number): number {
    if (v === undefined || v === '') return fallback;
    const n = typeof v === 'number' ? v : Number(v);
    return Number.isFinite(n) ? n : fallback;
  },
};
