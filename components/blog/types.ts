import type { CategoryKey } from '@/lib/posts';

/** What the client-side blog list needs to know about a post (no markdown body). */
export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  dateLabel: string;
  category: CategoryKey;
  categoryLabel: string;
  emoji: string;
  tags: string[];
  readMinutes: number;
  image?: string;
}
