import type { NextConfig } from 'next';

// The Supabase URL and anon key are public values (they were VITE_ vars before).
// Accept either name so the Vercel env vars keep working without changes.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.VITE_SUPABASE_ANON_KEY ?? '';

const nextConfig: NextConfig = {
  // Don't write AGENTS.md / upgrade notes into the repo on `next dev`
  agentRules: false,
  experimental: { agentUpgrade: false },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: supabaseUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: supabaseAnonKey,
  },
  async redirects() {
    return [
      // Old blog slugs
      { source: '/blog/RAG', destination: '/blog/intro-to-rag', permanent: true },
      {
        source: '/blog/comparative-rag-lab-project-overview-&-evaluation-dataset',
        destination: '/blog/comparative-rag-lab-evaluation-dataset',
        permanent: true,
      },
      { source: '/blog/archive', destination: '/blog', permanent: true },
      // Old portfolio pages now live on /about and /projects
      { source: '/portfolio/projects', destination: '/projects', permanent: true },
      { source: '/portfolio/about', destination: '/about', permanent: true },
      { source: '/portfolio/experience', destination: '/about?tab=experience', permanent: true },
      { source: '/portfolio/skills', destination: '/about?tab=experience', permanent: true },
      { source: '/experience', destination: '/about?tab=experience', permanent: true },
      { source: '/skills', destination: '/about?tab=experience', permanent: true },
      { source: '/portfolio', destination: '/about', permanent: true },
      { source: '/resume', destination: '/Advait_Joshi_Resume.pdf', permanent: false },
    ];
  },
};

export default nextConfig;
