import type { Metadata } from 'next';
import { ComingSoon } from '@/components/ComingSoon';
import '../styles/soon.css';

export const metadata: Metadata = {
  title: 'YouTube',
  description: "Advait Joshi's YouTube channel: videos on AI, building things and life as a 21-year-old engineer. Coming soon.",
  alternates: { canonical: '/youtube' },
};

export default function YouTubePage() {
  return (
    <ComingSoon
      title="YouTube."
      sub="Videos on AI, building things and life as a 21-year-old engineer. Coming soon."
      bg="linear-gradient(135deg,#ffd6dc,#ffe9ec)"
      fg="#9f1239"
      btn="#e11d48"
      emoji="🎬"
      head="The channel is on its way."
      para="I'm putting together my first videos. Drop your email and I'll let you know when the first one goes live."
      ideas={[
        ['🧪', 'Build-alongs', 'Building real AI projects from scratch, mistakes included.'],
        ['🎓', 'Explainers', 'RAG, agents and evals explained simply, without the hype.'],
        ['🌍', 'Life & plans', 'Studying, Germany plans and everything in between.'],
      ]}
    />
  );
}
