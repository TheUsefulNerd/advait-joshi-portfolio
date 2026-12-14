import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';
import '../styles/soon.css';

export const metadata: Metadata = {
  title: 'Book Reviews',
  description: 'Honest book reviews by Advait Joshi: tech, self-growth and the occasional novel. Coming soon.',
  alternates: { canonical: '/book-reviews' },
  // Unlinked for now (not in the dock, footer or sitemap). Relink when reviews exist.
  robots: { index: false, follow: true },
};

export default function BookReviewsPage() {
  return (
    <ComingSoon
      title="Book Reviews."
      sub="Honest takes on what I read: tech, self-growth and the occasional novel."
      bg="linear-gradient(135deg,#fff1b8,#fff8dc)"
      fg="#713f12"
      btn="#ca8a04"
      emoji="📚"
      head="Reviews are on the shelf."
      para="I'm finishing a few books before writing them up properly. Get a ping when the first review is out."
      ideas={[
        ['⭐', 'Honest ratings', "What was worth it, what wasn't, and who it's for."],
        ['📝', 'Key takeaways', 'The ideas I actually kept, in a few minutes of reading.'],
        ['🔗', 'Linked to Bookmarks', "See what I'm reading now on the Bookmarks page."],
      ]}
    />
  );
}
