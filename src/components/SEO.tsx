import { Helmet } from 'react-helmet-async';
import { SITE_URL, DEFAULT_OG_IMAGE, absoluteUrl } from '@/lib/site';

interface SEOProps {
  title?: string;
  description?: string;
  type?: 'website' | 'article';
  /** Site path (e.g. /og-image.png) or absolute URL */
  image?: string;
  /** Site path (e.g. /blog/my-post) or absolute URL */
  url?: string;
}

export function SEO({
  title = 'Advait Joshi | Portfolio & Blog',
  description = 'Portfolio and blog of Advait Joshi, showcasing work in AI, Machine Learning, and Agentic Systems.',
  type = 'website',
  image,
  url = SITE_URL,
}: SEOProps) {
  // Some pages already pass "X | Advait Joshi"; don't append the name twice
  const fullTitle = title.includes('Advait Joshi') ? title : `${title} | Advait Joshi`;
  const absUrl = absoluteUrl(url);
  const absImage = absoluteUrl(image || DEFAULT_OG_IMAGE);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={absUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={absUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={absImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={absUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={absImage} />
    </Helmet>
  );
}
