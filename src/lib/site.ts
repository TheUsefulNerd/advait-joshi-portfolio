// Single source of truth for the public site URL.
// scripts/generate-seo.js reads SITE_URL from this file, so keep it a plain
// string literal on one line.
export const SITE_URL = 'https://advaitszone.com';

export const DEFAULT_OG_IMAGE = '/og-image.png';

export const GITHUB_URL = 'https://github.com/TheUsefulNerd';

// Public contact email (shown on the site; also the newsletter's reply-to address)
export const CONTACT_EMAIL = 'advait.official.work@gmail.com';

/** Turn a site path (or an already absolute URL) into an absolute URL. */
export function absoluteUrl(pathOrUrl: string = '/'): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return encodeURI(`${SITE_URL}${path}`);
}
