'use client';

import Link from 'next/link';
import { useState } from 'react';
import { STATUS_CHIP } from '@/lib/projectStatus';

export interface ProjectCardData {
  slug: string;
  title: string;
  tagline: string;
  status: string;
  tags: string[];
  cover?: string;
  emoji?: string;
  liveUrl?: string;
  githubUrl?: string;
  videoUrl?: string;
}


const FILTERS = [
  ['all', 'All'],
  ['Live', 'Live'],
  ['Demo video', 'Demo video'],
  ['Completed', 'Completed'],
  ['In progress', 'In progress'],
] as const;

const PASTELS = ['#e5e3ff', '#ffe1cc', '#d6f5ef', '#fff1b8', '#dbeafe', '#ffd6dc'];

export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  const [f, setF] = useState<string>('all');
  const list = projects.filter((p) => f === 'all' || p.status === f);
  return (
    <>
      <div className="fl2">
        <h3>All projects</h3>
        {projects.length > 1 && (
          <div className="pl" role="group" aria-label="Filter by status">
            {FILTERS.map(([k, label]) => (
              <button type="button" key={k} className={f === k ? 'on' : ''} aria-pressed={f === k} onClick={() => setF(k)}>{label}</button>
            ))}
          </div>
        )}
      </div>
      <div className="pg">
        {list.map((p, i) => {
          const chip = STATUS_CHIP[p.status] ?? STATUS_CHIP['In progress'];
          return (
            <Link className="pc" href={`/projects/${p.slug}`} key={p.slug}>
              <div className="im" style={p.cover ? undefined : { background: PASTELS[i % PASTELS.length] }}>
                {p.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.cover} alt="" loading="lazy" />
                ) : (
                  p.emoji ?? '🛠️'
                )}
                <span className={`chip ${chip[0]}`}>{chip[1]}</span>
              </div>
              <div className="bd">
                <h3>{p.title}</h3>
                <p>{p.tagline}</p>
                <div className="stk">{p.tags.slice(0, 4).map((t) => <span key={t}>{t}</span>)}</div>
                <div className="lk">
                  <span>Case study →</span>
                  {p.liveUrl && <span>Live ↗</span>}
                  {p.videoUrl && <span>Demo ▶</span>}
                </div>
              </div>
            </Link>
          );
        })}
        <div className="pc soonc">
          <div className="im" style={{ background: 'var(--soft)' }}>🚧</div>
          <div className="bd"><h3>More on the way</h3><p>I&apos;m writing up more of my work. New projects land here first.</p></div>
        </div>
      </div>
    </>
  );
}
