import Link from 'next/link';
import { CONTACT_EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_URL } from '@/lib/site';

/** Single dark footer. `compact` hides the "Let's talk" block (used on /contact, which already is that). */
export function Footer({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="ft">
      <div className="in">
        {!compact && (
          <div className="top">
            <div>
              <h3>Let&apos;s <em>talk.</em></h3>
              <p className="sub">Have a role, a project, or just want to say hi? My inbox is always open, and I reply.</p>
              <Link className="mail" href="/contact">{CONTACT_EMAIL} <span>↗</span></Link>
              <div className="soc">
                <a href={LINKEDIN_URL} title="LinkedIn" target="_blank" rel="noopener noreferrer">in</a>
                <a href={GITHUB_URL} title="GitHub" target="_blank" rel="noopener noreferrer">GH</a>
                <Link href="/youtube" title="YouTube">▶</Link>
                <a href={`mailto:${CONTACT_EMAIL}`} title="Email">@</a>
              </div>
            </div>
            <div className="cols3">
              <div><h5>Explore</h5><Link href="/">Home</Link><Link href="/blog">Blog</Link><Link href="/projects">Projects</Link><Link href="/about">About</Link></div>
              <div><h5>About</h5><Link href="/about">About me</Link><Link href="/about?tab=updates">Updates</Link><Link href="/about?tab=experience">Experience</Link><a href={RESUME_URL} target="_blank" rel="noopener">Resume</a></div>
              <div><h5>More</h5><Link href="/youtube">YouTube<em>SOON</em></Link><Link href="/bookmarks">Bookmarks<em>SOON</em></Link><Link href="/blog#loop">Newsletter</Link><Link href="/contact">Contact</Link></div>
            </div>
          </div>
        )}
        <div className="wm2" aria-hidden="true">ADVAIT JOSHI</div>
        <div className="bot"><span>© {new Date().getFullYear()} Advait Joshi · Made with ☕ in Hyderabad</span><span>advaitszone.com</span></div>
      </div>
    </footer>
  );
}
