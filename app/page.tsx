import Image from 'next/image';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Greeting } from '@/components/Greeting';
import { SubscribeForm } from '@/components/SubscribeForm';
import { formatUpdateDate, getUpdates } from '@/lib/content';
import { CATEGORY_COLORS } from '@/lib/covers';
import { CATEGORIES, getAllPosts } from '@/lib/posts';

export default function HomePage() {
  const updates = getUpdates().slice(0, 4);
  const [newest, second] = getAllPosts();
  const short = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).toUpperCase();

  return (
    <>
      <header className="hero">
        <div className="top">
          <div className="logo">advaits<span>zone</span></div>
          <Link className="pill" href="/about?tab=experience"><i></i>Open to AI Engineer roles</Link>
        </div>
        <div className="big reveal" aria-hidden="true">ADVAIT</div>
        <div className="glow" />
        <Image className="me-img reveal" src="/images/advait-cutout.png" alt="Advait Joshi" width={552} height={1037} priority sizes="(max-width: 860px) 80vw, 560px" />
        <div className="front reveal" aria-hidden="true">JOSHI</div>
        <div className="left reveal">
          <h1 className="g"><Greeting />,<br /><em>welcome to my corner of the world.</em></h1>
          <div className="cta">
            <Link className="btn" href="/blog">Read the blog →</Link>
            <Link className="btn ghost" style={{ background: 'var(--card)' }} href="/projects">See my work</Link>
          </div>
        </div>
      </header>

      <main className="x">
        <section className="upd2 reveal">
          <div className="updp">
            <div className="updh">
              <b>Updates <span className="live"><i></i>Latest</span></b>
              <Link className="more" href="/about?tab=updates">All updates <span>→</span></Link>
            </div>
            <div className="ur">
              {updates.map((u) => (
                <Link className="uc" key={u.date + u.title} href={`/about?tab=updates#${u.id}`}>
                  <div className="dt"><div className="ic" style={{ background: u.color }}>{u.icon}</div><span>{formatUpdateDate(u.date, u.monthOnly)}</span></div>
                  <div className="t">{u.title}</div>
                  <div className="s">{u.text}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="ab reveal">
          <div className="abp">
            <div className="head">
              <Image src="/images/advait.jpg" alt="Advait Joshi" width={120} height={120} />
              <div><div className="lab2">About me</div><h2 className="big3" style={{ marginTop: 8 }}>Hey, I&apos;m Advait. <em>Nice to meet you.</em></h2></div>
            </div>
            <p className="lead" style={{ position: 'relative', zIndex: 1 }}>
              I&apos;m a 21-year-old AI engineer from Hyderabad. I build things, write about what I learn, and document the bits of life that matter to me.
            </p>
            <div className="cols">
              <div><h4><i style={{ background: '#d6f5ef' }}>🛠️</i>What I do</h4><p>I build agentic systems and RAG pipelines that hold up in the real world, not just in demos.</p></div>
              <div><h4><i style={{ background: '#e5e3ff' }}>🧭</i>Where I&apos;ve been</h4><p>Eligere.ai, DRDO and Techpeek, across enterprise AI, defence and legal-tech. <Link href="/about?tab=experience">Experience →</Link></p></div>
              <div><h4><i style={{ background: '#ffe1cc' }}>✈️</i>Where I&apos;m headed</h4><p>A Masters in Germany, and a YouTube channel documenting the whole journey.</p></div>
              <div><h4><i style={{ background: '#fff1b8' }}>🌱</i>This site</h4><p>Tech, lifestyle, grooming, Germany and plans. Everything I care about, in one place.</p></div>
            </div>
          </div>
        </section>

        <section className="blk reveal">
          <h2 className="blkh">Explore <em>the zone.</em></h2>
          <div className="two">
            <Link className="bl2" href="/blog">
              <div className="k">THE BLOG</div>
              <h3>Read.</h3>
              <p>Notes on tech, life, Germany and everything in between.</p>
              <div className="cats">{CATEGORIES.map((c) => <span key={c.key}>{c.label}</span>)}</div>
              <div className="go">→</div>
              <div className="stack">
                {second && (
                  <div className="mini m1">
                    <div className="c" style={{ background: CATEGORY_COLORS[second.category].light[0], color: CATEGORY_COLORS[second.category].light[1] }}>{second.title}</div>
                    <div className="t">{second.title}</div>
                    <div className="d">{short(second.date)} · {second.categoryLabel.toUpperCase()}</div>
                  </div>
                )}
                {newest && (
                  <div className="mini m2">
                    <div className="c" style={{ background: CATEGORY_COLORS[newest.category].strong[0], color: CATEGORY_COLORS[newest.category].strong[1] }}>{newest.title.split(/\s[-–:]\s|:/)[0]}</div>
                    <div className="t">{newest.title}</div>
                    <div className="d">{short(newest.date)} · {newest.categoryLabel.toUpperCase()}</div>
                  </div>
                )}
              </div>
            </Link>
            <div className="tiles">
              <Link className="tile" href="/projects" style={{ background: '#ffe1cc' }}><span className="ar">↗</span><div className="em">🛠️</div><div><h4>Projects</h4><p>Case studies &amp; demos</p></div></Link>
              <Link className="tile" href="/about" style={{ background: '#e5e3ff' }}><span className="ar">↗</span><div className="em">💼</div><div><h4>About</h4><p>Updates, experience &amp; resume</p></div></Link>
              <Link className="tile" href="/youtube" style={{ background: '#ffd6dc' }}><span className="sn">Soon</span><div className="em">▶️</div><div><h4>YouTube</h4><p>Videos on the way</p></div></Link>
              <Link className="tile" href="/bookmarks" style={{ background: '#d6f5ef' }}><span className="sn">Soon</span><div className="em">🔖</div><div><h4>Bookmarks</h4><p>My reading list, coming soon</p></div></Link>
            </div>
          </div>
        </section>

        <section className="xs reveal">
          <div className="nl">
            <div style={{ position: 'relative' }}><h3>Get new posts in your inbox.</h3><p>Tech, life lessons, Germany and more. No spam, unsubscribe anytime.</p></div>
            <div><SubscribeForm /><small>Join the first readers. One email per new post.</small></div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
