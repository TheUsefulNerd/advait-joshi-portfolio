'use client';

import { useState } from 'react';

export interface BookmarkRow {
  title: string;
  source: string;
  url: string;
  kind: string;
  status: string;
  note: string;
  dateLabel: string;
}

const ICON: Record<string, string> = { paper: '📄', book: '📘', article: '📰', video: '🎬', tool: '🛠️' };
const STATUS: Record<string, [string, string]> = {
  reading: ['ch-read', 'READING'],
  want: ['ch-want', 'WANT TO READ'],
  done: ['ch-done', 'FINISHED'],
};
const S_FILTERS = [['all', 'All'], ['reading', 'Reading'], ['want', 'Want to read'], ['done', 'Finished']] as const;
const T_FILTERS = [['all', 'All types'], ['article', '📰 Articles'], ['book', '📘 Books'], ['paper', '📄 Papers'], ['video', '🎬 Videos'], ['tool', '🛠️ Tools']] as const;

export function BookmarkList({ items }: { items: BookmarkRow[] }) {
  const [s, setS] = useState('all');
  const [t, setT] = useState('all');
  const list = items.filter((b) => (s === 'all' || b.status === s) && (t === 'all' || b.kind === t));
  const group = (val: string, set: (v: string) => void, opts: readonly (readonly [string, string])[], label: string, sm = false) => (
    <div className={`pl${sm ? ' sm' : ''}`} role="group" aria-label={label}>
      {opts.map(([k, l]) => (
        <button type="button" key={k} className={val === k ? 'on' : ''} aria-pressed={val === k} onClick={() => set(k)}>{l}</button>
      ))}
    </div>
  );
  return (
    <>
      <div className="fl2">
        {group(s, setS, S_FILTERS, 'Filter by status')}
        {group(t, setT, T_FILTERS, 'Filter by type', true)}
      </div>
      <div className="list">
        {list.map((b) => (
          <a className="bmr" href={b.url} target="_blank" rel="noopener noreferrer" key={b.title + b.url}>
            <span className="ic" aria-hidden="true">{ICON[b.kind] ?? '🔖'}</span>
            <div className="mn">
              <div className="tt">{b.title} <span className="ar">↗</span></div>
              <div className="src">{b.source}</div>
              {b.note && <p>{b.note}</p>}
            </div>
            <div className="rt"><span className={`chip ${STATUS[b.status]?.[0] ?? 'ch-want'}`}>{STATUS[b.status]?.[1] ?? ''}</span><span className="dt">{b.dateLabel}</span></div>
          </a>
        ))}
        {list.length === 0 && <div className="bmr" style={{ display: 'block', textAlign: 'center', color: 'var(--muted)' }}>Nothing here yet.</div>}
      </div>
    </>
  );
}
