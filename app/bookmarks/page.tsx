import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';
import '../styles/soon.css';

// The full Bookmarks page lives in ./full-page.tsx. When content/bookmarks.md
// has real items, replace this file's contents with that file's.
export const metadata: Metadata = {
  title: 'Bookmarks',
  description: 'What Advait Joshi is reading, watching and saving for later. Coming soon.',
  alternates: { canonical: '/bookmarks' },
  robots: { index: false, follow: true },
};

export default function BookmarksPage() {
  return (
    <ComingSoon
      title="Bookmarks."
      sub="Articles, papers, videos and books I'm reading or saving for later. Coming soon."
      bg="linear-gradient(135deg,#d6f5ef,#ecfbf7)"
      fg="#0b4f63"
      btn="#0f766e"
      emoji="🔖"
      head="The reading list is on its way."
      para="I'm collecting the things worth your time. Drop your email and I'll let you know when it's up."
      ideas={[
        ['📄', 'Papers', 'The AI papers I actually read, with a line on why each matters.'],
        ['📰', 'Articles', 'Engineering write-ups and essays worth saving.'],
        ['📖', 'Books', "What I'm reading now, and what stuck."],
      ]}
    />
  );
}
