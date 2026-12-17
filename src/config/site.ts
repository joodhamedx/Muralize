/* Public contact configuration.
   Values come from VITE_* environment variables at build time (see .env.example).
   Anything left empty is hidden on the site: nothing is invented. */

const env = import.meta.env;
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

export const site = {
  /** Public email address shown on the site, e.g. hello@yourdomain.com */
  email: clean(env.VITE_CONTACT_EMAIL),
  /** Display phone number, e.g. +962 7X XXX XXXX */
  phone: clean(env.VITE_CONTACT_PHONE),
  /** WhatsApp number in international format, digits only, e.g. 9627XXXXXXXX */
  whatsapp: clean(env.VITE_WHATSAPP_NUMBER).replace(/\D/g, ''),
  /** Instagram handle without @ */
  instagram: clean(env.VITE_INSTAGRAM_HANDLE).replace(/^@/, ''),
  /** Where the questionnaire posts to. Defaults to this site's own /api. */
  enquiryEndpoint: clean(env.VITE_ENQUIRY_ENDPOINT) || '/api/enquiry',
  statusEndpoint: (clean(env.VITE_ENQUIRY_ENDPOINT) || '/api/enquiry').replace(/\/enquiry$/, '/status'),
  /** Show placeholder portfolio entries (development preview builds only). */
  portfolioPreview: env.DEV || env.VITE_PORTFOLIO_PREVIEW === 'true',
  /** Absolute site URL, used for canonical links when set. */
  url: clean(env.VITE_SITE_URL).replace(/\/$/, ''),
};

export const hasDirectContact = Boolean(site.email || site.phone || site.whatsapp || site.instagram);
