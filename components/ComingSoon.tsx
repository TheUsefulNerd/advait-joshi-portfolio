import { Footer } from './Footer';
import { PageHeader, PageTop } from './PageTop';
import { SubscribeForm } from './SubscribeForm';

/** Shared layout for the YouTube and Book Reviews "coming soon" pages. The Notify me box joins the newsletter. */
export function ComingSoon(props: {
  title: string;
  sub: string;
  bg: string;
  fg: string;
  btn: string;
  emoji: string;
  head: string;
  para: string;
  ideas: [string, string, string][];
}) {
  return (
    <>
      <div className="pg-soon">
        <PageTop />
        <PageHeader title={props.title} sub={props.sub} />
        <div className="soon2">
          <div className="sc3" style={{ color: props.fg }}>
            <div className="bg" style={{ background: props.bg }} />
            <div>
              <span className="k">COMING SOON</span>
              <h2 className="fh">{props.head}</h2>
              <p>{props.para}</p>
              <SubscribeForm button="Notify me" buttonStyle={{ background: props.btn }} done="You're on the list! Check your inbox to confirm." />
            </div>
            <div className="big-em" aria-hidden="true">{props.emoji}</div>
          </div>
          <div className="sec2">WHAT&apos;S COMING</div>
          <div className="ideas">
            {props.ideas.map(([e, t, p]) => (
              <div className="idc" key={t}><div className="e" aria-hidden="true">{e}</div><b>{t}</b><p>{p}</p></div>
            ))}
          </div>
        </div>
      </div>
      <div style={{ height: 110 }} />
      <Footer />
    </>
  );
}
