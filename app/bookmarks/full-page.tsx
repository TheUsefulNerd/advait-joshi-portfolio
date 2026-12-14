import type { Metadata } from 'next';
import { BookmarkList } from '@/components/bookmarks/BookmarkList';
import { Footer } from '@/components/Footer';
import { PageHeader, PageTop } from '@/components/PageTop';
import { formatMonth, getBookmarks } from '@/lib/content';
import '../styles/bookmarks.css';

export const metadata: Metadata = {
  title: 'Bookmarks',
  description: "What Advait Joshi is reading, watching and saving for later: articles, books, papers and videos.",
  alternates: { canonical: '/bookmarks' },
};

const KIND_LABEL: Record<string, string> = { book: '📖 READING NOW', paper: '📄 READING NOW', article: '📰 READING NOW', video: '🎬 WATCHING NOW', tool: '🛠️ TRYING NOW' };

export default function BookmarksPage() {
  const { reading, items } = getBookmarks();
  return (
    <>
      <div className="pg-bookmarks">
        <PageTop />
        <PageHeader title="Bookmarks." sub="Things I'm reading, watching, or saving for later. A peek into what's shaping how I think." />
        <div className="wrap">
          {reading.length > 0 && (
            <div className="nowg">
              {reading.map((r) => (
                <a className="nc" href={r.url || undefined} target="_blank" rel="noopener noreferrer" key={r.title}>
                  <div className="bk" style={{ background: r.cover }} aria-hidden="true">{r.title}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="k">{KIND_LABEL[r.kind] ?? '📖 READING NOW'}</div>
                    <h3>{r.title}</h3>
                    <div className="by">{r.by}</div>
                    <div className="bar" role="progressbar" aria-valuenow={r.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.title} progress`}><i style={{ width: `${r.progress}%` }} /></div>
                    <div className="pct">{r.progressText ? `${r.progressText} · ` : ''}{r.progress}%</div>
                  </div>
                </a>
              ))}
            </div>
          )}
          <BookmarkList items={items.map((b) => ({ ...b, dateLabel: formatMonth(b.date) }))} />
        </div>
      </div>
      <div style={{ height: 110 }} />
      <Footer />
    </>
  );
}
