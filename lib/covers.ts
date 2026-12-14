import type { CategoryKey } from './posts';

/** Strong and light colour pairs per blog category (used by small covers and mini cards). */
export const CATEGORY_COLORS: Record<CategoryKey, { strong: [string, string]; light: [string, string] }> = {
  tech: { strong: ['#0e7490', '#fff'], light: ['#d6f5ef', '#0e7490'] },
  life: { strong: ['#c2410c', '#fff'], light: ['#ffe1cc', '#c2410c'] },
  groom: { strong: ['#4338ca', '#fff'], light: ['#e5e3ff', '#4338ca'] },
  de: { strong: ['#a16207', '#fff'], light: ['#fff1b8', '#713f12'] },
  yt: { strong: ['#be123c', '#fff'], light: ['#ffd6dc', '#9f1239'] },
  plan: { strong: ['#1d4ed8', '#fff'], light: ['#dbeafe', '#1e3a8a'] },
};
