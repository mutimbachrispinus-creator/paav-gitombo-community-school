// Official domain & email normalization utilities for PAAV-Gitombo Community School.
// Canonical website: https://www.paav-gitomboschool.co.ke (www.paav-gitomboschool.co.ke)
// Canonical email domain: @paav-gitomboschool.co.ke

export const OFFICIAL_DOMAIN = 'paav-gitomboschool.co.ke';
export const OFFICIAL_WWW_HOST = 'www.paav-gitomboschool.co.ke';
export const OFFICIAL_SITE_URL = 'https://www.paav-gitomboschool.co.ke';
export const OFFICIAL_DEFAULT_EMAIL = 'info@paav-gitomboschool.co.ke';
export const OFFICIAL_ADMIN_EMAIL = 'admin@paav-gitomboschool.co.ke';

const LEGACY_WP_ASSET_RE = /https?:\/\/(?:www\.)?paav[-_]?gitombo(?:school)?\.com\/wp-content\/[^\s"'<>)]+/gi;
const LEGACY_WEB_ORIGIN_RE = /https?:\/\/(?:www\.)?paav[-_]?gitombo(?:school)?\.(?:com|co\.ke)/gi;
const LEGACY_EMAIL_DOMAIN_RE = /@paav[-_]?gitombo(?:school)?\.(?:com|co\.ke)\b/gi;
const LEGACY_BARE_HOST_RE = /(^|[^@\w.-])(?:www\.)?paav[-_]?gitombo(?:school)?\.com\b/gi;

export function sanitizeOfficialText(input = '') {
  if (input == null) return '';
  const str = String(input);
  if (!str) return '';
  return str
    .replace(LEGACY_WP_ASSET_RE, `${OFFICIAL_SITE_URL}/logo.png`)
    .replace(LEGACY_WEB_ORIGIN_RE, OFFICIAL_SITE_URL)
    .replace(LEGACY_EMAIL_DOMAIN_RE, `@${OFFICIAL_DOMAIN}`)
    .replace(LEGACY_BARE_HOST_RE, `$1${OFFICIAL_WWW_HOST}`);
}

export function normalizeOfficialEmail(raw = '', fallback = OFFICIAL_DEFAULT_EMAIL) {
  const cleaned = sanitizeOfficialText(String(raw || '').trim());
  if (!cleaned) return fallback;
  if (/^careers@paav-gitomboschool\.co\.ke$/i.test(cleaned)) {
    return OFFICIAL_DEFAULT_EMAIL;
  }
  return cleaned;
}

export function normalizeSenderHeader(raw = '', fallback = `PAAV-Gitombo Community School <${OFFICIAL_DEFAULT_EMAIL}>`) {
  const cleaned = sanitizeOfficialText(String(raw || '').trim());
  if (!cleaned) return fallback;
  return cleaned.replace(/\bcareers@paav-gitomboschool\.co\.ke\b/gi, OFFICIAL_DEFAULT_EMAIL);
}

export function isInternalSchoolEmail(raw = '') {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) return false;
  return /@paav[-_]?gitombo(?:school)?\.(?:com|co\.ke)$/i.test(email);
}
