import Link from 'next/link';

/** The logo + "Open to AI Engineer roles" row at the top of every inner page. */
export function PageTop() {
  return (
    <div className="ptop">
      <Link className="lg" href="/"><i>a</i>advaitszone</Link>
      <Link className="st" href="/about?tab=experience">Open to AI Engineer roles</Link>
    </div>
  );
}

/** Big gradient page title on the left, a one-liner on the right. */
export function PageHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <header className="ph2">
      <h1>{title}</h1>
      <p>{sub}</p>
    </header>
  );
}
