'use client';

import { useEffect, useState } from 'react';

const TABS = [
  { key: 'updates', label: 'Recent updates' },
  { key: 'experience', label: 'Experience' },
  { key: 'site', label: 'This site' },
] as const;
type Key = (typeof TABS)[number]['key'];

/** Tabs for /about. Deep-linkable: /about?tab=experience */
export function AboutTabs({ panes }: { panes: Record<Key, React.ReactNode> }) {
  const [tab, setTab] = useState<Key>('updates');

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab');
    if (t && TABS.some((x) => x.key === t)) setTab(t as Key);
    // Arriving from a Home update card: scroll to that update and flash it.
    const id = decodeURIComponent(window.location.hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el?.classList.contains('ui')) {
      requestAnimationFrame(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      el.classList.add('hl');
      window.setTimeout(() => el.classList.remove('hl'), 2200);
    }
  }, []);

  const choose = (k: Key) => {
    setTab(k);
    const url = new URL(window.location.href);
    url.searchParams.set('tab', k);
    window.history.replaceState(null, '', url);
  };

  return (
    <>
      <nav className="tabs" role="tablist" aria-label="About sections">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" id={`tab-${t.key}`} aria-selected={tab === t.key} aria-controls={`pane-${t.key}`}
            className={tab === t.key ? 'on' : ''} onClick={() => choose(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>
      {TABS.map((t) => (
        <section key={t.key} id={`pane-${t.key}`} role="tabpanel" aria-labelledby={`tab-${t.key}`}
          className={`pane${t.key === 'experience' ? ' ex' : t.key === 'site' ? ' site' : ''}${tab === t.key ? ' on' : ''}`}>
          {panes[t.key]}
        </section>
      ))}
    </>
  );
}
