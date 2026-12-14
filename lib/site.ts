// Single source of truth for site-wide constants.
export const SITE_URL = 'https://advaitszone.com';
export const SITE_NAME = 'advaitszone';
export const AUTHOR = 'Advait Joshi';
export const SITE_DESCRIPTION =
  "Advait Joshi's corner of the internet: an AI engineer writing about tech, life, Germany and the plans in between.";

export const DEFAULT_OG_IMAGE = '/og-image.png';

export const GITHUB_URL = 'https://github.com/TheUsefulNerd';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/advaitszone';
export const RESUME_URL = '/Advait_Joshi_Resume.pdf';

// Public contact email (shown on the site; also the newsletter's reply-to address)
export const CONTACT_EMAIL = 'advait.official.work@gmail.com';

/** Turn a site path (or an already absolute URL) into an absolute URL. */
export function absoluteUrl(pathOrUrl: string = '/'): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return encodeURI(`${SITE_URL}${path}`);
}
