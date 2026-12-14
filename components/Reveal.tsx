'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/** Fades in every `.reveal` element as it scrolls into view (re-runs on each page). */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal:not(.in)'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    els.forEach((el, i) => {
      el.style.transitionDelay = (i < 3 ? i * 90 : 0) + 'ms';
      io.observe(el);
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
