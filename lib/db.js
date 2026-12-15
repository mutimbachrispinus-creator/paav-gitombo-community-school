import { createClient } from '@libsql/client';
import {
  PICTORIAL_CATEGORIES,
  PICTORIAL_CATEGORY_META,
  categorizePhoto,
  normalizePictorialCategory,
  derivePhotoTitle,
  isValidPictorialImageUrl
} from './pictorial.js';
import {
  parseInboundEmailRecord,
  parseInboundSmsRecord,
  nowSqlTimestamp
} from './admissionsParser.js';
import {
  FOUNDING_YEAR,
  getYearsOfExistence,
  syncHeritageYearsText,
  normalizeGlanceMetricRow
} from './heritage.js';
import {
  calculateInstitutionalPopulation,
  getSchoolPopulationData,
  DEFAULT_POPULATION_BASELINE
} from './population.js';
import {
  OFFICIAL_DOMAIN,
  OFFICIAL_WWW_HOST,
  OFFICIAL_SITE_URL,
  OFFICIAL_DEFAULT_EMAIL,
  sanitizeOfficialText,
  normalizeOfficialEmail
} from './domain.js';

export {
  PICTORIAL_CATEGORIES,
  PICTORIAL_CATEGORY_META,
  categorizePhoto,
  normalizePictorialCategory,
  derivePhotoTitle,
  isValidPictorialImageUrl,
  FOUNDING_YEAR,
  getYearsOfExistence,
  syncHeritageYearsText,
  normalizeGlanceMetricRow,
  calculateInstitutionalPopulation,
  getSchoolPopulationData,
  DEFAULT_POPULATION_BASELINE
};

function getCloudflareEnvSafe() {
  try {
    const { getCloudflareContext } = require('@opennextjs/cloudflare');
    const ctx = getCloudflareContext?.();
    return ctx?.env || {};
  } catch {
    return {};
  }
}

function readDbEnv(...keys) {
  const cfEnv = getCloudflareEnvSafe();
  for (const k of keys) {
    const pVal = typeof process !== 'undefined' && process?.env?.[k];
    if (pVal && String(pVal).trim()) return String(pVal).trim();
    const cVal = cfEnv?.[k];
    if (cVal && String(cVal).trim()) return String(cVal).trim();
  }
  return '';
}

function getResolvedDbConfig() {
  const rawUrl = readDbEnv('TURSO_URL', 'TURSO_DATABASE_URL');
  const token = readDbEnv('TURSO_TOKEN', 'TURSO_AUTH_TOKEN');
  const lower = rawUrl.toLowerCase();
  const isTurso = Boolean(
    rawUrl &&
      (lower.startsWith('libsql:') ||
        lower.startsWith('https:') ||
        lower.startsWith('http:') ||
        lower.startsWith('wss:') ||
        lower.startsWith('ws:'))
  );
  // Normalize libsql:// to https:// unless ?tls=0 is explicitly requested so Cloudflare Workers always use clean HTTP fetch
  let clientUrl = rawUrl || 'file:paavgitombo.db';
  if (lower.startsWith('libsql://') && !lower.includes('tls=0')) {
    clientUrl = 'https://' + rawUrl.slice('libsql://'.length);
  }
  return { rawUrl, clientUrl, token, isTurso };
}

export function getDatabaseStatus() {
  const { rawUrl, isTurso, token } = getResolvedDbConfig();
  return {
    isTurso,
    engine: isTurso ? 'Turso Cloud LibSQL' : 'Local LibSQL / SQLite Engine',
    urlMasked: rawUrl ? (rawUrl.length > 20 ? rawUrl.slice(0, 15) + '...' + rawUrl.slice(-6) : rawUrl) : 'file:paavgitombo.db',
    hasToken: Boolean(token),
    status: isTurso ? 'Active (Turso Cloud Connected)' : 'Active (Local LibSQL Fallback — Set TURSO_URL to sync to Turso Cloud)'
  };
}

let dbClient;
let dbClientKey = '';

export function resetDbClient() {
  try {
    dbClient?.close?.();
  } catch {}
  dbClient = null;
  dbClientKey = '';
}

function createConfiguredDbClient({ clientUrl, token, isTurso }) {
  const opts = {
    url: clientUrl,
    ...(token ? { authToken: token } : {})
  };
  if (isTurso && typeof globalThis !== 'undefined' && typeof globalThis.fetch === 'function') {
    // Always invoke the active runtime/request fetch so Worker isolates never hold a stale fetch reference
    opts.fetch = (...args) => globalThis.fetch(...args);
  }
  return createClient(opts);
}

export function getDb() {
  const cfg = getResolvedDbConfig();
  const nextKey = `${cfg.clientUrl}::${cfg.token ? 'auth' : 'noauth'}`;

  if (dbClient && dbClientKey === nextKey) {
    if (!dbClient.closed) return dbClient;
    resetDbClient();
  }

  try {
    dbClient = createConfiguredDbClient(cfg);
    dbClientKey = nextKey;
  } catch (err) {
    console.warn('[DB Client Initialization Notice]:', err?.message);
    dbClient = {
      execute: async () => ({ rows: [] }),
      batch: async () => []
    };
    dbClientKey = '';
  }
  return dbClient;
}

export const db = new Proxy({}, {
  get(_, prop) {
    const target = getDb();
    const val = target[prop];
    return typeof val === 'function' ? val.bind(target) : val;
  }
});

export function getSeniorAssessmentInfo() {
  return {
    exam: 'KJSEA & Senior Pathways',
    fullName: 'Kenya Junior School Education Assessment (KJSEA) & Senior School Campaign',
    performance: 'STEM, Social Sciences & Arts Pathways',
    subtext: 'Building Gitombo Village’s first Senior School while sponsoring 25+ high school & college scholars',
    isTransitioning: true
  };
}

export function getSchoolEmailFromName(name) {
  if (!name) return 'info@paav-gitomboschool.co.ke';
  let clean = String(name)
    .replace(/^paav[\s\-]*gitombo\s+/i, '')
    .replace(/^paav\s+/i, '')
    .trim();
  if (!clean) clean = String(name).trim();
  const firstWord = clean.split(/[\s_\-]+/)[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!firstWord) return 'info@paav-gitomboschool.co.ke';
  return `${firstWord}@paav-gitomboschool.co.ke`;
}

export const DEFAULT_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=PAAV-Gitombo+community+school,+XR69%2BP2H,+Gitombo,+Kiambu+County';
export const DEFAULT_MAPS_EMBED_URL = 'https://maps.google.com/maps?q=PAAV-Gitombo%20community%20school%2C%20XR69%2BP2H%2C%20Gitombo%2C%20Gitombo%20village&t=m&z=16&output=embed&iwloc=near';

export function getSchoolMapsUrl(school, fallbackMapsUrl = DEFAULT_MAPS_URL) {
  const customUrl = String(school?.maps_url || '').trim();
  if (customUrl) return customUrl;
  const loc = String(school?.location || '').trim();
  if (loc && !/gitombo/i.test(loc)) {
    const queryStr = [school?.name, loc].filter(Boolean).join(', ');
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryStr)}`;
  }
  return fallbackMapsUrl || DEFAULT_MAPS_URL;
}

export const CATS = PICTORIAL_CATEGORIES;

export const D = {
  name: 'PAAV-GITOMBO COMMUNITY SCHOOL',
  motto: 'More Than Academics',
  slogan: 'Adopt, Empower, and Transform',
  founded: `${FOUNDING_YEAR} (${getYearsOfExistence()} Years of Impact)`,
  learners: '220+',
  boarders: 'Day School (Meals & Textbooks Provided)',
  teachers: '20+ Dedicated Educators & Staff',
  ratio: '1:15',
  kpsea_perf: 'Grade 6 KPSEA Competency Mastery',
  kjsea_perf: 'Grade 9 KJSEA Pathway Placement',
  admin_sms_phone: '+254 758 922 915',
  phone: '+254 758 922 915',
  email: 'info@paav-gitomboschool.co.ke',
  careers_email: 'info@paav-gitomboschool.co.ke',
  location: "Gitombo 'B', Komothai, Kiambu County, Kenya",
  hours: 'Mon – Fri: 8:00 AM – 6:00 PM',
  welcome: 'Welcome to PAAV-Gitombo Community School — where education goes beyond classrooms as a Christ-centered ministry of hope, transforming the Gitombo community one child and one family at a time.',
  about: 'PAAV-Gitombo Community School is a non-profit Christian institution in Gitombo Village, Kiambu County (approx. 40 km from Nairobi), guided by the motto “More Than Academics.” Envisioned by founder Wanjiru Mukunga in 2003 and opened in 2014 with just three children and one teacher inside a small mabati (corrugated iron-sheet) classroom, the school has grown into a thriving sanctuary serving over 230 learners with 20+ teachers and support staff. Officially registered in 2022 as PAAV-Gitombo Community Primary and Junior School, we deliver Kenya’s Competency-Based Curriculum (CBC) across ECDE, Primary, and Junior School, while removing rural barriers to education by providing daily nutritious meals, clean water, textbooks, ICT literacy, 4K agriculture, music, sports, spiritual discipleship, family entrepreneurship (Pillars Program), and 100% High School & College scholarships.',
  mission: 'Adopt, Empower, and Transform — breaking the cycle of poverty in Gitombo by equipping children and families with Christ-centered CBC education, daily nutrition, spiritual discipleship, and sustainable community empowerment.',
  vision: 'A transformed, thriving, and Christ-anchored Gitombo community where every child fulfills their God-given academic, spiritual, and leadership potential — raising not just scholars, but godly leaders.',
  values: 'Christ-Centered Faith, Building Character, Transforming Lives, Integrity, Stewardship, Diligence, Compassion, Holistic Excellence.',
  maps_url: DEFAULT_MAPS_URL,
  maps_embed_url: DEFAULT_MAPS_EMBED_URL,
  social_facebook: 'https://www.facebook.com/PAAVGitombo',
  social_instagram: 'https://www.instagram.com/paavgitombo/',
  social_youtube: 'https://www.youtube.com/watch?v=EuZuPsMAtvE',
  partner_name: 'Hope Gitombo',
  partner_url: 'https://www.hopegitombo.org/',
  donate_international_url: 'https://www.coloradogives.org/donate/Paav-gitombo',
  paav_10_pdf_url: '/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf',
  whatsapp_phone: '254758922915',
  whatsapp_url: 'https://wa.me/254758922915?text=Hello%20PAAV-Gitombo%20Community%20School,%20I%20would%20like%20to%20inquire%20about%20admissions%20or%20supporting%20the%20school.',
  social_twitter: '',
  social_linkedin: '',
  social_tiktok: '',
  fees_url: '/donate'
};

const TABLE_SCHEMAS = [
  'CREATE TABLE IF NOT EXISTS schools(id INTEGER PRIMARY KEY, slug TEXT UNIQUE, name TEXT, category TEXT DEFAULT "JUNIOR SCHOOL (CBC)", tagline TEXT DEFAULT "", level TEXT DEFAULT "", color TEXT DEFAULT "#890007", image TEXT DEFAULT "", phone TEXT DEFAULT "", email TEXT DEFAULT "", welcome TEXT DEFAULT "", about TEXT DEFAULT "", mission TEXT DEFAULT "", vision TEXT DEFAULT "", founded TEXT DEFAULT "", learners TEXT DEFAULT "", boarders TEXT DEFAULT "", day_scholars TEXT DEFAULT "", ratio TEXT DEFAULT "", sort INTEGER DEFAULT 0, admin_key TEXT, admin_email TEXT DEFAULT "", admin_hash TEXT DEFAULT "", location TEXT DEFAULT "Gitombo \'B\', Komothai, Kiambu County, Kenya", maps_url TEXT DEFAULT "", admin_name TEXT DEFAULT "School Administrator", fees_url TEXT DEFAULT "")',
  'CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, slug TEXT UNIQUE, title TEXT, body TEXT, image TEXT, category TEXT DEFAULT "School News", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS hero(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, image TEXT, headline TEXT, sub TEXT, button_text TEXT DEFAULT "Donate & Support", button_link TEXT DEFAULT "/donate", button_alt_text TEXT DEFAULT "Explore Our School", button_alt_link TEXT DEFAULT "/about", sort INTEGER DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS photos(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, category TEXT, image TEXT, caption TEXT, title TEXT DEFAULT "", source_section TEXT DEFAULT "gallery", created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS images(id INTEGER PRIMARY KEY AUTOINCREMENT, mime TEXT, data BLOB, is_chunked INTEGER DEFAULT 0, total_size INTEGER DEFAULT 0, chunk_size INTEGER DEFAULT 0, total_chunks INTEGER DEFAULT 0, filename TEXT DEFAULT "", visual_hint TEXT DEFAULT "")',
  'CREATE TABLE IF NOT EXISTS media_chunks(media_id INTEGER NOT NULL, chunk_index INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY(media_id, chunk_index))',
  'CREATE TABLE IF NOT EXISTS settings(k TEXT PRIMARY KEY, v TEXT)',
  'CREATE TABLE IF NOT EXISTS visits(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, name TEXT, phone TEXT, email TEXT, visit_date TEXT, guests INTEGER, grade TEXT DEFAULT "", notes TEXT DEFAULT "", source TEXT DEFAULT "website", source_ref TEXT DEFAULT "", status TEXT DEFAULT "pending", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS enquiries(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, name TEXT, phone TEXT, email TEXT, message TEXT, grade TEXT DEFAULT "", source TEXT DEFAULT "website", source_ref TEXT DEFAULT "", status TEXT DEFAULT "pending", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS inbound_sms(id INTEGER PRIMARY KEY, sender TEXT, receiver TEXT, text TEXT, raw_id TEXT DEFAULT "", status TEXT DEFAULT "received", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS inbound_emails(id INTEGER PRIMARY KEY, sender_name TEXT, sender_email TEXT, recipient TEXT, subject TEXT, body TEXT, html TEXT DEFAULT "", status TEXT DEFAULT "received", is_starred INTEGER DEFAULT 0, is_read INTEGER DEFAULT 0, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS comm_logs(id INTEGER PRIMARY KEY, type TEXT, direction TEXT, sender TEXT, recipient TEXT, subject TEXT DEFAULT "", content TEXT, status TEXT, is_starred INTEGER DEFAULT 0, is_read INTEGER DEFAULT 0, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS email_accounts(id INTEGER PRIMARY KEY, email TEXT UNIQUE, display_name TEXT, department TEXT, password TEXT DEFAULT "paavgitombo2026", forward_to TEXT DEFAULT "", auto_reply TEXT DEFAULT "", can_login INTEGER DEFAULT 1, role TEXT DEFAULT "Staff", is_active INTEGER DEFAULT 1, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS videos(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, title TEXT, youtube_url TEXT, category TEXT DEFAULT "Ministry Story", description TEXT DEFAULT "", thumbnail TEXT DEFAULT "", featured INTEGER DEFAULT 1, sort INTEGER DEFAULT 0, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, title TEXT, department TEXT DEFAULT "Academic", category TEXT DEFAULT "Teaching", contract_type TEXT DEFAULT "Full-Time", location TEXT DEFAULT "Gitombo \'B\', Kiambu County", description TEXT, requirements TEXT, deadline TEXT, status TEXT DEFAULT "open", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS job_applications(id INTEGER PRIMARY KEY, job_id INTEGER DEFAULT 0, job_title TEXT DEFAULT "", applicant_name TEXT, email TEXT, phone TEXT, experience TEXT, cover_letter TEXT, resume_url TEXT DEFAULT "", status TEXT DEFAULT "new", created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS leadership_messages(id INTEGER PRIMARY KEY, school_id INTEGER DEFAULT 0, role TEXT DEFAULT "Founder & Director", name TEXT, title TEXT, quote TEXT, message TEXT, image TEXT DEFAULT "", sort INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS quick_links(id INTEGER PRIMARY KEY, title TEXT, url TEXT, category TEXT DEFAULT "General", description TEXT DEFAULT "", sort INTEGER DEFAULT 0, is_active INTEGER DEFAULT 1, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT "Super Administrator", school_id INTEGER DEFAULT 0, school_name TEXT DEFAULT "All Levels", phone TEXT DEFAULT "", is_active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS glance_metrics(id INTEGER PRIMARY KEY AUTOINCREMENT, stat_value TEXT NOT NULL, stat_label TEXT NOT NULL, stat_desc TEXT NOT NULL, sort INTEGER DEFAULT 0)',
  'CREATE TABLE IF NOT EXISTS exam_results(id INTEGER PRIMARY KEY AUTOINCREMENT, exam_category TEXT NOT NULL DEFAULT "national", school_id INTEGER DEFAULT 0, school_name TEXT DEFAULT "All Levels", exam_name TEXT NOT NULL, academic_year TEXT DEFAULT "2026", cohort_size TEXT DEFAULT "", mean_grade TEXT DEFAULT "", performance_breakdown TEXT DEFAULT "", top_subjects TEXT DEFAULT "", summary_notes TEXT DEFAULT "", is_published INTEGER DEFAULT 1, sort INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS parent_testimonials(id INTEGER PRIMARY KEY AUTOINCREMENT, parent_name TEXT NOT NULL, learner_name TEXT DEFAULT "", grade_or_division TEXT NOT NULL, relationship TEXT DEFAULT "Parent", rating INTEGER DEFAULT 5, comment TEXT NOT NULL, phone TEXT DEFAULT "", email TEXT DEFAULT "", status TEXT DEFAULT "pending", created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS alumni_stories(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, grad_year TEXT NOT NULL, campus_division TEXT DEFAULT "Sponsorship Program", current_role TEXT NOT NULL, university_or_company TEXT DEFAULT "", quote TEXT DEFAULT "", story TEXT NOT NULL, image_url TEXT DEFAULT "", video_url TEXT DEFAULT "", is_featured INTEGER DEFAULT 1, sort INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS learner_testimonials(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, grade_or_class TEXT NOT NULL, school_id INTEGER DEFAULT 0, school_name TEXT DEFAULT "PAAV-Gitombo Community School", comment TEXT NOT NULL, photo_url TEXT DEFAULT "", favorite_subject TEXT DEFAULT "", future_aspiration TEXT DEFAULT "", sort INTEGER DEFAULT 0, is_published INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, event_date TEXT NOT NULL, event_time TEXT DEFAULT "8:00 AM - 4:00 PM", category TEXT DEFAULT "Community", location TEXT DEFAULT "Gitombo \'B\' Campus, Kiambu", school_id INTEGER DEFAULT 0, school_name TEXT DEFAULT "All Levels", description TEXT DEFAULT "", is_featured INTEGER DEFAULT 1, is_active INTEGER DEFAULT 1, sort INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS login_otps(identity TEXT PRIMARY KEY, otp TEXT, scope INTEGER, target_email TEXT, target_phone TEXT, expires_at INTEGER, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS password_otps(identity TEXT PRIMARY KEY, otp TEXT, new_password TEXT, expires_at INTEGER, target_email TEXT, target_phone TEXT, admin_type TEXT, created TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS photo_likes(photo_key TEXT PRIMARY KEY, likes_count INTEGER DEFAULT 0, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)',
  'CREATE TABLE IF NOT EXISTS photo_comments(id INTEGER PRIMARY KEY AUTOINCREMENT, photo_key TEXT NOT NULL, photo_title TEXT DEFAULT "", author_name TEXT NOT NULL, author_role TEXT DEFAULT "Visitor", comment TEXT NOT NULL, status TEXT DEFAULT "published", created_at TEXT DEFAULT CURRENT_TIMESTAMP)'
];

const COLUMN_MIGRATIONS = {
  schools: [
    ['category', 'TEXT DEFAULT "JUNIOR SCHOOL (CBC)"'],
    ['tagline', 'TEXT DEFAULT ""'],
    ['level', 'TEXT DEFAULT ""'],
    ['color', 'TEXT DEFAULT "#890007"'],
    ['image', 'TEXT DEFAULT ""'],
    ['phone', 'TEXT DEFAULT ""'],
    ['email', 'TEXT DEFAULT ""'],
    ['welcome', 'TEXT DEFAULT ""'],
    ['about', 'TEXT DEFAULT ""'],
    ['mission', 'TEXT DEFAULT ""'],
    ['vision', 'TEXT DEFAULT ""'],
    ['founded', 'TEXT DEFAULT ""'],
    ['learners', 'TEXT DEFAULT ""'],
    ['boarders', 'TEXT DEFAULT ""'],
    ['day_scholars', 'TEXT DEFAULT ""'],
    ['ratio', 'TEXT DEFAULT ""'],
    ['sort', 'INTEGER DEFAULT 0'],
    ['admin_key', 'TEXT'],
    ['admin_email', 'TEXT DEFAULT ""'],
    ['admin_hash', 'TEXT DEFAULT ""'],
    ['location', 'TEXT DEFAULT "Gitombo \'B\', Komothai, Kiambu County, Kenya"'],
    ['maps_url', 'TEXT DEFAULT ""'],
    ['admin_name', 'TEXT DEFAULT "School Administrator"'],
    ['fees_url', 'TEXT DEFAULT ""']
  ],
  posts: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['image', 'TEXT DEFAULT ""'],
    ['category', 'TEXT DEFAULT "School News"'],
    ['created', 'TEXT DEFAULT CURRENT_TIMESTAMP']
  ],
  hero: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['image', 'TEXT DEFAULT ""'],
    ['headline', 'TEXT DEFAULT ""'],
    ['sub', 'TEXT DEFAULT ""'],
    ['button_text', 'TEXT DEFAULT "Donate & Support"'],
    ['button_link', 'TEXT DEFAULT "/donate"'],
    ['button_alt_text', 'TEXT DEFAULT "Explore Our School"'],
    ['button_alt_link', 'TEXT DEFAULT "/about"'],
    ['sort', 'INTEGER DEFAULT 0']
  ],
  photos: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['category', 'TEXT DEFAULT "Academics & Classroom"'],
    ['image', 'TEXT DEFAULT ""'],
    ['caption', 'TEXT DEFAULT ""'],
    ['title', 'TEXT DEFAULT ""'],
    ['source_section', 'TEXT DEFAULT "gallery"'],
    ['created_at', 'TEXT DEFAULT ""']
  ],
  images: [
    ['is_chunked', 'INTEGER DEFAULT 0'],
    ['total_size', 'INTEGER DEFAULT 0'],
    ['chunk_size', 'INTEGER DEFAULT 0'],
    ['total_chunks', 'INTEGER DEFAULT 0'],
    ['filename', 'TEXT DEFAULT ""'],
    ['visual_hint', 'TEXT DEFAULT ""']
  ],
  visits: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['grade', 'TEXT DEFAULT ""'],
    ['notes', 'TEXT DEFAULT ""'],
    ['source', 'TEXT DEFAULT "website"'],
    ['source_ref', 'TEXT DEFAULT ""'],
    ['status', 'TEXT DEFAULT "pending"'],
    ['created', 'TEXT DEFAULT ""']
  ],
  enquiries: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['grade', 'TEXT DEFAULT ""'],
    ['source', 'TEXT DEFAULT "website"'],
    ['source_ref', 'TEXT DEFAULT ""'],
    ['status', 'TEXT DEFAULT "pending"'],
    ['created', 'TEXT DEFAULT ""']
  ],
  inbound_sms: [
    ['raw_id', 'TEXT DEFAULT ""'],
    ['status', 'TEXT DEFAULT "received"'],
    ['created', 'TEXT DEFAULT CURRENT_TIMESTAMP']
  ],
  inbound_emails: [
    ['html', 'TEXT DEFAULT ""'],
    ['status', 'TEXT DEFAULT "received"'],
    ['is_starred', 'INTEGER DEFAULT 0'],
    ['is_read', 'INTEGER DEFAULT 0'],
    ['created', 'TEXT DEFAULT CURRENT_TIMESTAMP']
  ],
  comm_logs: [
    ['subject', 'TEXT DEFAULT ""'],
    ['status', 'TEXT DEFAULT "received"'],
    ['is_starred', 'INTEGER DEFAULT 0'],
    ['is_read', 'INTEGER DEFAULT 0'],
    ['created', 'TEXT DEFAULT CURRENT_TIMESTAMP']
  ],
  email_accounts: [
    ['display_name', 'TEXT DEFAULT ""'],
    ['department', 'TEXT DEFAULT "General Desk"'],
    ['password', 'TEXT DEFAULT "paavgitombo2026"'],
    ['forward_to', 'TEXT DEFAULT ""'],
    ['auto_reply', 'TEXT DEFAULT ""'],
    ['can_login', 'INTEGER DEFAULT 1'],
    ['role', 'TEXT DEFAULT "Staff"'],
    ['is_active', 'INTEGER DEFAULT 1']
  ],
  videos: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['category', 'TEXT DEFAULT "Ministry Story"'],
    ['description', 'TEXT DEFAULT ""'],
    ['thumbnail', 'TEXT DEFAULT ""'],
    ['featured', 'INTEGER DEFAULT 1'],
    ['sort', 'INTEGER DEFAULT 0']
  ],
  leadership_messages: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['role', 'TEXT DEFAULT "Founder & Director"'],
    ['title', 'TEXT DEFAULT ""'],
    ['quote', 'TEXT DEFAULT ""'],
    ['image', 'TEXT DEFAULT ""'],
    ['sort', 'INTEGER DEFAULT 0'],
    ['is_active', 'INTEGER DEFAULT 1']
  ],
  alumni_stories: [
    ['campus_division', 'TEXT DEFAULT "Sponsorship Program"'],
    ['university_or_company', 'TEXT DEFAULT ""'],
    ['quote', 'TEXT DEFAULT ""'],
    ['image_url', 'TEXT DEFAULT ""'],
    ['video_url', 'TEXT DEFAULT ""'],
    ['is_featured', 'INTEGER DEFAULT 1'],
    ['sort', 'INTEGER DEFAULT 0']
  ],
  learner_testimonials: [
    ['school_id', 'INTEGER DEFAULT 0'],
    ['school_name', 'TEXT DEFAULT "PAAV-Gitombo Community School"'],
    ['photo_url', 'TEXT DEFAULT ""'],
    ['favorite_subject', 'TEXT DEFAULT ""'],
    ['future_aspiration', 'TEXT DEFAULT ""'],
    ['sort', 'INTEGER DEFAULT 0'],
    ['is_published', 'INTEGER DEFAULT 1']
  ]
};

const INDEX_SCHEMAS = [
  'CREATE INDEX IF NOT EXISTS idx_schools_slug ON schools(slug)',
  'CREATE INDEX IF NOT EXISTS idx_schools_sort ON schools(sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_schools_admin_key ON schools(admin_key)',
  'CREATE INDEX IF NOT EXISTS idx_posts_school_id ON posts(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug)',
  'CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category)',
  'CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_posts_school_cat ON posts(school_id, category)',
  'CREATE INDEX IF NOT EXISTS idx_hero_school_id ON hero(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_hero_school_sort ON hero(school_id, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_photos_school_id ON photos(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_photos_category ON photos(category)',
  'CREATE INDEX IF NOT EXISTS idx_photos_school_cat ON photos(school_id, category)',
  'CREATE INDEX IF NOT EXISTS idx_visits_school_id ON visits(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_visits_status ON visits(status)',
  'CREATE INDEX IF NOT EXISTS idx_visits_created ON visits(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_visits_source_ref ON visits(source_ref)',
  'CREATE INDEX IF NOT EXISTS idx_enquiries_school_id ON enquiries(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status)',
  'CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_enquiries_source_ref ON enquiries(source_ref)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_sms_sender ON inbound_sms(sender)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_sms_status ON inbound_sms(status)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_sms_created ON inbound_sms(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_emails_recipient ON inbound_emails(recipient)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_emails_status ON inbound_emails(status)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_emails_created ON inbound_emails(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_inbound_emails_is_read ON inbound_emails(is_read)',
  'CREATE INDEX IF NOT EXISTS idx_comm_logs_type ON comm_logs(type)',
  'CREATE INDEX IF NOT EXISTS idx_comm_logs_direction ON comm_logs(direction)',
  'CREATE INDEX IF NOT EXISTS idx_comm_logs_status ON comm_logs(status)',
  'CREATE INDEX IF NOT EXISTS idx_comm_logs_created ON comm_logs(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_email_accounts_email ON email_accounts(email)',
  'CREATE INDEX IF NOT EXISTS idx_email_accounts_active ON email_accounts(is_active, can_login)',
  'CREATE INDEX IF NOT EXISTS idx_videos_school_id ON videos(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_videos_featured ON videos(featured)',
  'CREATE INDEX IF NOT EXISTS idx_videos_sort ON videos(sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_jobs_school_id ON jobs(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status)',
  'CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications(job_id)',
  'CREATE INDEX IF NOT EXISTS idx_job_applications_status ON job_applications(status)',
  'CREATE INDEX IF NOT EXISTS idx_job_applications_created ON job_applications(created DESC)',
  'CREATE INDEX IF NOT EXISTS idx_leadership_school_id ON leadership_messages(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_leadership_active_sort ON leadership_messages(is_active, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_quick_links_active_sort ON quick_links(is_active, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email)',
  'CREATE INDEX IF NOT EXISTS idx_admins_active ON admins(is_active)',
  'CREATE INDEX IF NOT EXISTS idx_admins_school_id ON admins(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_glance_metrics_sort ON glance_metrics(sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_exam_results_school_id ON exam_results(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_exam_results_published ON exam_results(is_published, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_parent_testimonials_status ON parent_testimonials(status)',
  'CREATE INDEX IF NOT EXISTS idx_parent_testimonials_created ON parent_testimonials(created_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_alumni_stories_featured_sort ON alumni_stories(is_featured, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_learner_testimonials_school ON learner_testimonials(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_learner_testimonials_pub_sort ON learner_testimonials(is_published, sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_events_school_id ON events(school_id)',
  'CREATE INDEX IF NOT EXISTS idx_events_active_date ON events(is_active, event_date ASC)',
  'CREATE INDEX IF NOT EXISTS idx_events_sort ON events(sort ASC)',
  'CREATE INDEX IF NOT EXISTS idx_login_otps_expires ON login_otps(expires_at)',
  'CREATE INDEX IF NOT EXISTS idx_password_otps_expires ON password_otps(expires_at)',
  'CREATE INDEX IF NOT EXISTS idx_media_chunks_media ON media_chunks(media_id, chunk_index ASC)',
  'CREATE INDEX IF NOT EXISTS idx_photo_comments_key ON photo_comments(photo_key, id DESC)',
  'CREATE INDEX IF NOT EXISTS idx_photo_comments_status ON photo_comments(status)'
];

export const DEFAULT_HERO_SLIDES = [
  {
    school_id: 0,
    image: '/images/campus/hero-prayer.jpg',
    headline: 'TRANSFORMING THE GITOMBO COMMUNITY: ONE CHILD, ONE FAMILY AT A TIME',
    sub: 'Your support helps us equip over 230 learners with Christ-centered CBC skills, nutritious daily meals, hope, and opportunities for a brighter future.',
    button_text: 'Donate & Support',
    button_link: '/donate',
    button_alt_text: 'Discover Our Story',
    button_alt_link: '/about',
    sort: 1
  },
  {
    school_id: 0,
    image: '/images/campus/hero-kindergarten.jpg',
    headline: 'EMPOWERING OUR LEARNERS TO FULFILL THEIR POTENTIAL',
    sub: 'Every Child Matters — from CBC academics and ICT training to music, debate, sports, and 4K agriculture, our learners enjoy a joyful, holistic school experience.',
    button_text: 'Take a Photo Tour',
    button_link: '/pictorial',
    button_alt_text: 'Explore CBC Levels',
    button_alt_link: '/academics',
    sort: 2
  },
  {
    school_id: 0,
    image: '/images/campus/hero-whole-school.jpg',
    headline: 'EMPOWERING THE FUTURE THROUGH CHRIST-CENTERED EDUCATION',
    sub: 'Join us in making a lasting difference in Gitombo Village — empowering children to grow spiritually and academically while building Gitombo’s first Senior School.',
    button_text: 'Build Senior School',
    button_link: '/donate#senior-school',
    button_alt_text: 'Visit Gitombo Campus',
    button_alt_link: '/admissions#visit',
    sort: 3
  }
];

export const DEFAULT_POSTS = [
  {
    school_id: 1,
    slug: 'help-us-build-first-senior-school-in-gitombo',
    title: 'Help Us Build the Very First Senior School in Gitombo Village',
    category: 'Capital Campaign',
    image: '/images/campus/senior-fundraiser-flyer.jpg',
    created: '2026-10-21',
    body: `PAAV-Gitombo Community School has been making a transformative difference in Gitombo Village, Kiambu County through Christ-centered education for the past 12 years. Having started humbly in 2014 with just 3 children in kindergarten and 1 teacher inside an iron-sheet (mabati) classroom, we now serve over 230 children across ECDE, Primary, and Junior School.\n\nWith our pioneer Grade 9 Junior School cohort preparing for the Kenya Junior School Education Assessment (KJSEA), our community faces an urgent milestone: Gitombo Village has never had a Senior School.\n\nWe are rallying friends, partners, churches, and well-wishers in Kenya and around the world through Hope Gitombo to build the first Senior School in the community. Your generous partnership will directly help us:\n• Build modern Senior School classrooms and learning facilities\n• Equip dedicated STEM, Integrated Science, and ICT laboratories\n• Hire passionate, TSC-certified Senior School educators\n\nEvery gift — whether via M-Pesa (Tai Sacco Paybill 644700 or Equity Paybill 247247) or internationally through Hope Gitombo on ColoradoGives — brings Gitombo’s children closer to completing high school right in a safe, Christ-centered community.`
  },
  {
    school_id: 1,
    slug: 'six-sponsored-scholars-graduate-from-college-2026',
    title: 'Milestone Celebration: Cohort of 6 PAAV-Sponsored Scholars Graduate from College',
    category: 'Sponsorship Impact',
    image: '/images/campus/graduation-2026.jpg',
    created: '2026-09-15',
    body: `We give glory to God for a historic harvest in our High School and Tertiary Sponsorship Program! Between 2025 and 2026, a cohort of 6 sponsored students from Gitombo Village officially graduated from colleges across Kenya.\n\nThe PAAV Sponsorship Program exists to ensure that academically gifted children from Gitombo whose families cannot afford secondary or higher education are never locked out of their dreams. Through the faithfulness of donors and Hope Gitombo partners, PAAV pays 100% of both tuition and boarding fees for each sponsored scholar attending high school or college.\n\nTo date, more than 25 young people from Gitombo have accessed secondary and tertiary opportunities through this initiative, returning as role models, professionals, and servant leaders uplifting their families.`
  },
  {
    school_id: 2,
    slug: 'pioneer-grade-9-junior-school-kjsea-preparation',
    title: 'Grade 9 Junior School Learners Excel in Project-Based CBC & Career Pathways',
    category: 'Junior School (CBC)',
    image: '/images/campus/grade-9-2026.jpg',
    created: '2026-09-02',
    body: `Officially registered in 2022 as PAAV-Gitombo Community Primary and Junior School, our Junior School (Grades 7, 8, and 9) continues to thrive as a learner-centered hub of discovery.\n\nAcross all nine mandatory Competency-Based Curriculum (CBC) learning areas — English, Kiswahili, Mathematics, Integrated Science, Social Studies, Pre-technical Studies, Agriculture & Nutrition, Christian Religious Education (CRE), and Creative Arts & Sports — our teachers serve as dedicated facilitators guiding hands-on research and practical assessments.\n\nAlongside continuous school-based competency evaluations, our career guidance mentors are walking closely with Grade 9 candidates as they prepare for the KNEC Kenya Junior School Education Assessment (KJSEA) and placement into STEM, Social Sciences, or Arts and Sports Science pathways.`
  },
  {
    school_id: 0,
    slug: 'pillars-program-empowering-gitombo-parents-and-families',
    title: 'Pillars Program: Strengthening Families Through Entrepreneurship & Weekly Bible Study',
    category: 'Community Ministry',
    image: '/images/campus/pillars-study.jpg',
    created: '2026-08-18',
    body: `At PAAV-Gitombo, we believe that transforming a child’s future goes hand-in-hand with strengthening the household they return to each evening. Our Ministry to the Parents — the Pillars Program — equips parents, guardians, and staff members to build resilient livelihoods through a two-pronged model:\n\n1. Entrepreneurship & Micro-Enterprise Training: Partnering with Get-Hope-Global curriculum, participants gain practical skills in business planning, financial literacy, bookkeeping, and marketing. Upon completing training, eligible parents receive seed micro-loans to launch or expand small businesses that stabilize family income.\n\n2. Weekly Bible Study Fellowship: Meeting every Sunday afternoon at Baraka House, weekly Scripture study nurtures integrity, faithful stewardship, diligence, and mutual encouragement across Gitombo households.`
  },
  {
    school_id: 3,
    slug: 'holistic-clubs-4k-agriculture-music-debate-and-ict',
    title: 'More Than Academics: 4K Agriculture, Music, Chess, Thursday Debates & ICT Lab',
    category: 'Co-Curricular Life',
    image: '/images/campus/music-recorder.png',
    created: '2026-07-24',
    body: `True to our motto “More Than Academics,” every afternoon and club session at PAAV-Gitombo invites children to uncover their God-given talents:\n\n• Agriculture 4K Club: Learners care for rabbits, dairy cows, and flourishing vegetable gardens while practicing sustainable modern farming.\n• Thursday Debate Club: Every Thursday, learners tackle lively motions that build research habits, articulate public speaking, and confident leadership.\n• Music & Creative Arts: Guided by a professional music teacher, pupils master the keyboard, guitar, drums, piano, and descant recorder, alongside weekly choir harmonies and chess competitions.\n• Computer Training Lab: Two dedicated IT personnel mentor learners in practical digital literacy, research, and computing skills for a tech-driven world.`
  },
  {
    school_id: 0,
    slug: 'paav-at-10-celebrating-over-a-decade-of-gods-faithfulness',
    title: 'From 3 Learners in a Mabati Room to 230+ Scholars: Celebrating Over a Decade of Impact',
    category: 'Heritage & Impact',
    image: '/images/campus/event-karura.jpg',
    created: '2026-06-10',
    body: `When founder Wanjiru (“Wanji”) Mukunga first envisioned a community transformation ministry for her home village of Gitombo in 2003, families depended almost entirely on subsistence farming and casual labor. Following the drilling of an 820-foot clean water borehole in 2013, PAAV-Gitombo Community School opened in 2014 with three kindergarteners and one teacher.\n\nOur PAAV@10 milestone report chronicles a remarkable decade of God’s faithfulness: over 230 enrolled children receiving daily nutritious meals at Baraka House and textbooks, 1,500+ village residents impacted across 2 square kilometers, 100+ children attending Sunday School every week, Karura Forest educational trips, annual Bible Weeks, and local employment for over 20 teachers and staff.`
  }
];

export const DEFAULT_PHOTOS = [
  { school_id: 0, category: 'Events & Chapel', image: '/images/campus/hero-prayer.jpg', title: 'Morning Prayer & Christ-Centered Devotion', caption: 'Learners and teachers gathered in prayer — nurturing spiritual foundations alongside academic excellence.', source_section: 'gallery' },
  { school_id: 4, category: 'Academics & Classroom', image: '/images/campus/hero-kindergarten.jpg', title: 'Joyful ECDE & Kindergarten Creative Learning', caption: 'Pre-primary children exploring literacy, coloring, and collaborative play in a warm classroom setting.', source_section: 'gallery' },
  { school_id: 0, category: 'Campus & Facilities', image: '/images/campus/hero-whole-school.jpg', title: 'Whole School Assembly at Gitombo Campus', caption: 'Over 230 ECDE, Primary, and Junior School learners united on the Gitombo campus.', source_section: 'gallery' },
  { school_id: 2, category: 'Academics & Classroom', image: '/images/campus/grade-9-2026.jpg', title: 'Pioneer Grade 9 Junior School Class (2026)', caption: 'Grade 9 CBC candidates in Imani House preparing for KJSEA and Senior School STEM, Social Sciences, and Arts pathways.', source_section: 'gallery' },
  { school_id: 0, category: 'Academics & Classroom', image: '/images/campus/library-reading.jpg', title: 'School Library & Reading Culture', caption: 'Learners cultivating reading habits, curiosity, and research skills in the PAAV-Gitombo library.', source_section: 'gallery' },
  { school_id: 0, category: 'Clubs, Music & Arts', image: '/images/campus/music-recorder.png', title: 'Music Program — Descant Recorder & Instruments', caption: 'Pupils mastering the descant recorder, keyboard, guitar, and drums under professional music mentorship.', source_section: 'gallery' },
  { school_id: 1, category: 'Events & Chapel', image: '/images/campus/graduation-2026.jpg', title: '2026 Graduation & Academic Celebration', caption: 'Celebrating milestone graduations and educational breakthroughs in the Gitombo community.', source_section: 'gallery' },
  { school_id: 0, category: 'Sports & Athletics', image: '/images/campus/sports-exercise.jpg', title: 'Physical Fitness, Athletics & Outdoor Games', caption: 'Active sports and physical education cultivating teamwork, health, and discipline at Tumaini Sports Field.', source_section: 'gallery' },
  { school_id: 0, category: 'Sports & Athletics', image: '/images/campus/happy-field.jpg', title: 'Joyful Play on Tumaini Sports Field', caption: 'Learners enjoying football, netball, volleyball, and Saturday community fellowship across the green field.', source_section: 'gallery' },
  { school_id: 0, category: 'Community & Leadership', image: '/images/campus/founder-wanjiru-class.jpg', title: 'Founder Wanjiru Mukunga with PAAV Learners', caption: 'Founder & Director Wanjiru (“Wanji”) Mukunga mentoring learners through the mission of Adopt, Empower, and Transform.', source_section: 'gallery' },
  { school_id: 0, category: 'Science & Labs', image: '/images/campus/club-computer.png', title: 'ICT & Computer Literacy Laboratory', caption: 'Two IT specialists guiding learners in hands-on digital skills, typing, and computer research from Grade 4 upwards.', source_section: 'gallery' },
  { school_id: 0, category: 'Science & Labs', image: '/images/campus/club-agriculture.jpg', title: 'Agriculture 4K Club & Sustainable Farming', caption: 'Hands-on agricultural innovation caring for vegetable gardens, rabbits, and dairy livestock.', source_section: 'gallery' },
  { school_id: 0, category: 'Clubs, Music & Arts', image: '/images/campus/club-debate.png', title: 'Thursday Debate Club & Public Speaking', caption: 'Sharpening critical thinking, articulate speech, and servant leadership every Thursday.', source_section: 'gallery' },
  { school_id: 0, category: 'Clubs, Music & Arts', image: '/images/campus/club-chess.jpg', title: 'Indoor Strategic Games & Chess Champions', caption: 'Students honing strategic thinking and concentration through chess and indoor board games.', source_section: 'gallery' },
  { school_id: 0, category: 'Community & Leadership', image: '/images/campus/staff-team-1.jpg', title: 'Dedicated PAAV-Gitombo Teaching & Support Faculty', caption: 'Our committed team of 20+ teachers and staff nurturing every child with love and excellence.', source_section: 'gallery' },
  { school_id: 0, category: 'Community & Leadership', image: '/images/campus/staff-team-2.jpg', title: 'Faculty Fellowship & Wednesday Bible Study', caption: 'Holistic staff mentorship and weekly Wednesday afternoon Bible study in Baraka House strengthening faith and unity.', source_section: 'gallery' },
  { school_id: 0, category: 'Events & Chapel', image: '/images/campus/event-karura.jpg', title: 'Karura Forest Fundraiser & Educational Trip', caption: 'Experiential outdoor exploration and community support during the Karura Forest trip.', source_section: 'gallery' },
  { school_id: 0, category: 'Events & Chapel', image: '/images/campus/event-bible.jpg', title: 'Annual Bible Week & Sunday School Ministry', caption: 'Engaging Scripture lessons, worship, and youth discipleship reaching 100+ children weekly.', source_section: 'gallery' },
  { school_id: 0, category: 'Student Life & Ministry', image: '/images/campus/event-camp.jpg', title: 'School Mentorship Camp & Youth With a Difference', caption: 'Holistic character formation, nutritious Baraka House meals, and Youth With a Difference (YWAD) mentorship.', source_section: 'gallery' },
  { school_id: 3, category: 'Events & Chapel', image: '/images/campus/event-closing.jpg', title: 'Term Closing Day & Talent Showcase', caption: 'Parents, teachers, and learners celebrating termly academic progress, music, and drama.', source_section: 'gallery' },
  { school_id: 4, category: 'Academics & Classroom', image: '/images/campus/ecde-class.jpg', title: 'ECDE Early Literacy & Numeracy Discovery', caption: 'Young learners building foundational phonics, counting, and motor skills through guided play.', source_section: 'gallery' },
  { school_id: 2, category: 'Academics & Classroom', image: '/images/campus/junior-class.jpg', title: 'Junior School Collaborative CBC Projects', caption: 'Grades 7–9 learners engaged in practical inquiry, group research, and competency mastery.', source_section: 'gallery' }
];

let ready;
export const init = (force = false) => {
  if (force) ready = null;
  return (ready ??= (async () => {
    try {
      if (!force) {
        try {
          const chk = await db.execute({
            sql: "SELECT k, v FROM settings WHERE k IN ('schema_paav_v3_pictorial_engagement', 'schema_paav_v4_co_ke_emails', 'schema_paav_v5_admissions_school_email', 'schema_paav_v6_official_domain_co_ke')",
            args: []
          });
          const map = Object.fromEntries((chk?.rows || []).map(r => [r.k, r.v]));
          if (
            map.schema_paav_v3_pictorial_engagement === '1' &&
            map.schema_paav_v4_co_ke_emails === '1' &&
            map.schema_paav_v5_admissions_school_email === '1' &&
            map.schema_paav_v6_official_domain_co_ke === '1'
          ) return;
        } catch {}
      }

      // Step 1: Create all tables
      await db.batch(TABLE_SCHEMAS);

      // Step 2: Inspect existing table columns and row counts
      const tableNames = Object.keys(COLUMN_MIGRATIONS);
      const pragmaQueries = tableNames.map(t => `PRAGMA table_info(${t})`);
      pragmaQueries.push(
        `SELECT
          (SELECT COUNT(*) FROM schools) AS schools_c,
          (SELECT COUNT(*) FROM hero) AS hero_c,
          (SELECT COUNT(*) FROM posts) AS posts_c,
          (SELECT COUNT(*) FROM videos) AS videos_c,
          (SELECT COUNT(*) FROM leadership_messages) AS lead_c,
          (SELECT COUNT(*) FROM quick_links) AS ql_c,
          (SELECT COUNT(*) FROM glance_metrics) AS gm_c,
          (SELECT COUNT(*) FROM exam_results) AS exam_c,
          (SELECT COUNT(*) FROM parent_testimonials) AS pt_c,
          (SELECT COUNT(*) FROM alumni_stories) AS alumni_c,
          (SELECT COUNT(*) FROM learner_testimonials) AS lt_c,
          (SELECT COUNT(*) FROM events) AS events_c,
          (SELECT COUNT(*) FROM jobs) AS jobs_c,
          (SELECT COUNT(*) FROM photos) AS photos_c`
      );
      const infoRes = await db.batch(pragmaQueries);

      // Step 3: Add missing columns safely
      const alterStmts = [];
      tableNames.forEach((t, idx) => {
        const existingCols = new Set((infoRes[idx]?.rows || []).map(r => String(r.name || '').toLowerCase()));
        for (const [colName, colDef] of COLUMN_MIGRATIONS[t]) {
          if (!existingCols.has(colName.toLowerCase())) {
            const safeDef = String(colDef).replace(/DEFAULT\s+CURRENT_TIMESTAMP/gi, 'DEFAULT ""');
            alterStmts.push(`ALTER TABLE ${t} ADD COLUMN ${colName} ${safeDef}`);
          }
        }
      });
      if (alterStmts.length > 0) {
        await db.batch(alterStmts);
      }

      // Step 4: Create indexes
      try {
        await db.batch(INDEX_SCHEMAS);
      } catch (idxErr) {
        console.warn('[DB Index Notice]:', idxErr?.message);
      }

      // Step 5: Seed initial default PAAV-Gitombo rows into any empty tables
      const counts = infoRes[tableNames.length]?.rows?.[0] || {};
      const seedStmts = [];

      if (Number(counts.schools_c || 0) === 0) {
        for (const s of DEFAULT_SCHOOLS) {
          seedStmts.push({
            sql: 'INSERT OR IGNORE INTO schools(id, slug, name, category, tagline, level, color, image, phone, email, welcome, about, mission, vision, founded, learners, boarders, day_scholars, ratio, sort, location, maps_url, admin_name, fees_url) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            args: [s.id, s.slug, s.name, s.category, s.tagline, s.level, s.color, s.image, s.phone, s.email, s.welcome, s.about, s.mission, s.vision, s.founded, s.learners, s.boarders, s.day_scholars, s.ratio, s.sort, s.location, s.maps_url || '', s.admin_name, s.fees_url || '/donate']
          });
        }
      }

      if (Number(counts.hero_c || 0) === 0) {
        for (const h of DEFAULT_HERO_SLIDES) {
          seedStmts.push({
            sql: 'INSERT INTO hero(school_id, image, headline, sub, button_text, button_link, button_alt_text, button_alt_link, sort) VALUES(?,?,?,?,?,?,?,?,?)',
            args: [h.school_id, h.image, h.headline, h.sub, h.button_text, h.button_link, h.button_alt_text, h.button_alt_link, h.sort]
          });
        }
      }

      if (Number(counts.posts_c || 0) === 0) {
        for (const p of DEFAULT_POSTS) {
          seedStmts.push({
            sql: 'INSERT OR IGNORE INTO posts(school_id, slug, title, body, image, category, created) VALUES(?,?,?,?,?,?,?)',
            args: [p.school_id, p.slug, p.title, p.body, p.image, p.category, p.created]
          });
        }
      }

      if (Number(counts.videos_c || 0) === 0) {
        for (const v of DEFAULT_VIDEOS) {
          seedStmts.push({
            sql: 'INSERT INTO videos(school_id, title, youtube_url, category, description, thumbnail, featured, sort) VALUES(?,?,?,?,?,?,?,?)',
            args: [v.school_id, v.title, v.youtube_url, v.category, v.description, v.thumbnail, v.featured, v.sort]
          });
        }
      }

      if (Number(counts.lead_c || 0) === 0) {
        for (const l of DEFAULT_LEADERSHIP) {
          seedStmts.push({
            sql: 'INSERT INTO leadership_messages(school_id, role, name, title, quote, message, image, sort, is_active) VALUES(?,?,?,?,?,?,?,?,1)',
            args: [l.school_id, l.role, l.name, l.title, l.quote, l.message, l.image, l.sort]
          });
        }
      }

      if (Number(counts.ql_c || 0) === 0) {
        for (const ql of DEFAULT_QUICK_LINKS) {
          seedStmts.push({
            sql: 'INSERT INTO quick_links(title, url, category, description, sort, is_active) VALUES(?,?,?,?,?,1)',
            args: [ql.title, ql.url, ql.category, ql.description, ql.sort]
          });
        }
      }

      if (Number(counts.gm_c || 0) === 0) {
        const yrsNow = `${getYearsOfExistence()}+`;
        for (const gm of DEFAULT_GLANCE_METRICS(yrsNow)) {
          seedStmts.push({
            sql: 'INSERT OR IGNORE INTO glance_metrics(id, stat_value, stat_label, stat_desc, sort) VALUES(?,?,?,?,?)',
            args: [gm.id, gm.stat_value, gm.stat_label, gm.stat_desc, gm.sort]
          });
        }
      }

      if (Number(counts.exam_c || 0) === 0) {
        for (const r of DEFAULT_EXAM_RESULTS) {
          seedStmts.push({
            sql: 'INSERT INTO exam_results(exam_category, school_id, school_name, exam_name, academic_year, cohort_size, mean_grade, performance_breakdown, top_subjects, summary_notes, is_published, sort) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
            args: [r.exam_category, r.school_id, r.school_name, r.exam_name, r.academic_year, r.cohort_size, r.mean_grade, r.performance_breakdown, r.top_subjects, r.summary_notes, r.is_published, r.sort]
          });
        }
      }

      if (Number(counts.pt_c || 0) === 0) {
        for (const pt of DEFAULT_PARENT_TESTIMONIALS) {
          seedStmts.push({
            sql: 'INSERT INTO parent_testimonials(parent_name, learner_name, grade_or_division, relationship, rating, comment, status, created_at) VALUES(?,?,?,?,?,?,?,?)',
            args: [pt.parent_name, pt.learner_name, pt.grade_or_division, pt.relationship, pt.rating, pt.comment, pt.status, pt.created_at]
          });
        }
      }

      if (Number(counts.alumni_c || 0) === 0) {
        for (const a of DEFAULT_ALUMNI_STORIES) {
          seedStmts.push({
            sql: 'INSERT INTO alumni_stories(name, grad_year, campus_division, current_role, university_or_company, quote, story, image_url, video_url, is_featured, sort) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
            args: [a.name, a.grad_year, a.campus_division, a.current_role, a.university_or_company, a.quote, a.story, a.image_url, a.video_url, a.is_featured, a.sort]
          });
        }
      }

      if (Number(counts.lt_c || 0) === 0) {
        for (const lt of DEFAULT_LEARNER_TESTIMONIALS) {
          seedStmts.push({
            sql: 'INSERT INTO learner_testimonials(name, grade_or_class, school_id, school_name, comment, photo_url, favorite_subject, future_aspiration, sort, is_published) VALUES(?,?,?,?,?,?,?,?,?,?)',
            args: [lt.name, lt.grade_or_class, lt.school_id, lt.school_name, lt.comment, lt.photo_url, lt.favorite_subject, lt.future_aspiration, lt.sort, lt.is_published]
          });
        }
      }

      if (Number(counts.events_c || 0) === 0) {
        for (const ev of DEFAULT_EVENTS) {
          seedStmts.push({
            sql: 'INSERT INTO events(title, event_date, event_time, category, location, school_id, school_name, description, is_featured, is_active, sort) VALUES(?,?,?,?,?,?,?,?,?,?,?)',
            args: [ev.title, ev.event_date, ev.event_time, ev.category, ev.location, ev.school_id, ev.school_name, ev.description, ev.is_featured, ev.is_active, ev.sort]
          });
        }
      }

      if (Number(counts.jobs_c || 0) === 0) {
        for (const j of DEFAULT_JOBS) {
          seedStmts.push({
            sql: 'INSERT INTO jobs(school_id, title, department, category, contract_type, location, description, requirements, deadline, status) VALUES(?,?,?,?,?,?,?,?,?,?)',
            args: [j.school_id, j.title, j.department, j.category, j.contract_type, j.location, j.description, j.requirements, j.deadline, j.status]
          });
        }
      }

      if (Number(counts.photos_c || 0) === 0) {
        for (const dp of DEFAULT_PHOTOS) {
          seedStmts.push({
            sql: 'INSERT INTO photos(school_id, category, image, title, caption, source_section) VALUES(?,?,?,?,?,?)',
            args: [dp.school_id, dp.category, dp.image, dp.title, dp.caption, dp.source_section]
          });
        }
      }

      // Ensure authentic 3-level day-school alignment on existing DBs (no misleading 4th boarding division)
      seedStmts.push({
        sql: "DELETE FROM schools WHERE slug='paav-senior'",
        args: []
      });
      for (const s of DEFAULT_SCHOOLS) {
        seedStmts.push({
          sql: `INSERT INTO schools(id, slug, name, category, tagline, level, color, image, phone, email, welcome, about, mission, vision, founded, learners, boarders, day_scholars, ratio, sort, location, maps_url, admin_name, fees_url)
                VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                ON CONFLICT(slug) DO UPDATE SET
                  name=excluded.name,
                  category=excluded.category,
                  tagline=excluded.tagline,
                  level=excluded.level,
                  learners=excluded.learners,
                  boarders=excluded.boarders,
                  day_scholars=excluded.day_scholars,
                  sort=excluded.sort`,
          args: [s.id, s.slug, s.name, s.category, s.tagline, s.level, s.color, s.image, s.phone, s.email, s.welcome, s.about, s.mission, s.vision, s.founded, s.learners, s.boarders, s.day_scholars, s.ratio, s.sort, s.location, s.maps_url || '', s.admin_name, s.fees_url || '/donate']
        });
      }
      const syncYrsNow = `${getYearsOfExistence()}+`;
      for (const gm of DEFAULT_GLANCE_METRICS(syncYrsNow)) {
        seedStmts.push({
          sql: 'INSERT INTO glance_metrics(id, stat_value, stat_label, stat_desc, sort) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET stat_value=excluded.stat_value, stat_label=excluded.stat_label, stat_desc=excluded.stat_desc, sort=excluded.sort',
          args: [gm.id, gm.stat_value, gm.stat_label, gm.stat_desc, gm.sort]
        });
      }
      seedStmts.push({
        sql: "UPDATE photos SET category='Student Life & Ministry' WHERE category='Boarding & Pastoral'",
        args: []
      });
      seedStmts.push({
        sql: "INSERT INTO settings(k, v) VALUES('schema_paav_v2_authentic_levels', '1') ON CONFLICT(k) DO UPDATE SET v='1'",
        args: []
      });
      seedStmts.push({
        sql: "INSERT INTO settings(k, v) VALUES('schema_paav_v3_pictorial_engagement', '1') ON CONFLICT(k) DO UPDATE SET v='1'",
        args: []
      });
      const legacyHost = ['paav', 'gitombo', 'school', '.com'].join('');
      const legacyAt = `@${legacyHost}`;
      const officialAt = `@${OFFICIAL_DOMAIN}`;
      const legacyLike = `%${legacyHost}%`;

      seedStmts.push({
        sql: `UPDATE schools SET email=? WHERE lower(email)=?`,
        args: [OFFICIAL_DEFAULT_EMAIL, `info${legacyAt}`]
      });
      seedStmts.push({
        sql: `UPDATE schools SET admin_email=REPLACE(lower(admin_email), ?, ?) WHERE lower(admin_email) LIKE ?`,
        args: [legacyAt, officialAt, `%${legacyAt}`]
      });
      seedStmts.push({
        sql: `UPDATE settings SET v=? WHERE k IN ('email', 'careers_email') AND lower(v) IN (?, ?, 'careers@paav-gitomboschool.co.ke')`,
        args: [OFFICIAL_DEFAULT_EMAIL, `info${legacyAt}`, `careers${legacyAt}`]
      });
      seedStmts.push({
        sql: `UPDATE settings SET v='admin@paav-gitomboschool.co.ke' WHERE k IN ('admin_email', 'admin_recovery_email') AND lower(v) IN (?, ?)`,
        args: [`admin${legacyAt}`, `info${legacyAt}`]
      });
      seedStmts.push({
        sql: `UPDATE settings SET v=REPLACE(REPLACE(REPLACE(REPLACE(v, ?, ?), ?, ?), ?, ?), 'paav-gitombo.co.ke', ?) WHERE lower(v) LIKE ? OR lower(v) LIKE '%paav-gitombo.co.ke%'`,
        args: [
          `https://${legacyHost}`,
          OFFICIAL_SITE_URL,
          `http://${legacyHost}`,
          OFFICIAL_SITE_URL,
          legacyAt,
          officialAt,
          OFFICIAL_DOMAIN,
          legacyLike
        ]
      });
      seedStmts.push({
        sql: `UPDATE settings SET v=REPLACE(v, ?, ?) WHERE lower(v) LIKE ?`,
        args: [legacyHost, OFFICIAL_WWW_HOST, legacyLike]
      });
      seedStmts.push({
        sql: "UPDATE quick_links SET description='Explore teaching and ministry opportunities at PAAV-Gitombo (info@paav-gitomboschool.co.ke)' WHERE lower(description) LIKE ?",
        args: [`%careers${legacyAt}%`]
      });
      seedStmts.push({
        sql: `UPDATE quick_links SET url=REPLACE(REPLACE(url, ?, ?), ?, ?), description=REPLACE(REPLACE(description, ?, ?), ?, ?) WHERE lower(url) LIKE ? OR lower(description) LIKE ?`,
        args: [`https://${legacyHost}`, OFFICIAL_SITE_URL, legacyHost, OFFICIAL_WWW_HOST, legacyAt, officialAt, legacyHost, OFFICIAL_WWW_HOST, legacyLike, legacyLike]
      });
      seedStmts.push({
        sql: `UPDATE admins SET email=REPLACE(lower(email), ?, ?) WHERE lower(email) LIKE ?`,
        args: [legacyAt, officialAt, `%${legacyAt}%`]
      });
      seedStmts.push({
        sql: `UPDATE email_accounts SET email='admissions@paav-gitomboschool.co.ke' WHERE lower(email) IN (?, 'admissions@paav-gitombo.co.ke')`,
        args: [`admissions${legacyAt}`]
      });
      seedStmts.push({
        sql: `UPDATE email_accounts SET email=REPLACE(lower(email), ?, ?) WHERE lower(email) LIKE ?`,
        args: [legacyAt, officialAt, `%${legacyAt}%`]
      });
      seedStmts.push({
        sql: `UPDATE email_accounts SET forward_to=REPLACE(lower(forward_to), ?, ?), auto_reply=REPLACE(REPLACE(REPLACE(auto_reply, ?, ?), ?, ?), ?, ?) WHERE lower(forward_to) LIKE ? OR lower(auto_reply) LIKE ?`,
        args: [
          legacyAt,
          officialAt,
          `https://${legacyHost}`,
          OFFICIAL_SITE_URL,
          legacyAt,
          officialAt,
          legacyHost,
          OFFICIAL_WWW_HOST,
          legacyLike,
          legacyLike
        ]
      });
      seedStmts.push({
        sql: `UPDATE posts SET body=REPLACE(REPLACE(REPLACE(body, ?, ?), ?, ?), ?, ?) WHERE lower(body) LIKE ?`,
        args: [`https://${legacyHost}`, OFFICIAL_SITE_URL, legacyAt, officialAt, legacyHost, OFFICIAL_WWW_HOST, legacyLike]
      });
      seedStmts.push({
        sql: `UPDATE inbound_emails SET sender_email=REPLACE(sender_email, ?, ?), recipient=REPLACE(recipient, ?, ?), body=REPLACE(REPLACE(body, ?, ?), ?, ?), html=REPLACE(REPLACE(html, ?, ?), ?, ?) WHERE lower(sender_email) LIKE ? OR lower(recipient) LIKE ? OR lower(body) LIKE ? OR lower(html) LIKE ?`,
        args: [
          legacyAt,
          officialAt,
          legacyAt,
          officialAt,
          legacyAt,
          officialAt,
          legacyHost,
          OFFICIAL_WWW_HOST,
          legacyAt,
          officialAt,
          legacyHost,
          OFFICIAL_WWW_HOST,
          legacyLike,
          legacyLike,
          legacyLike,
          legacyLike
        ]
      });
      seedStmts.push({
        sql: `UPDATE comm_logs SET sender=REPLACE(sender, ?, ?), recipient=REPLACE(recipient, ?, ?), content=REPLACE(REPLACE(content, ?, ?), ?, ?) WHERE lower(sender) LIKE ? OR lower(recipient) LIKE ? OR lower(content) LIKE ?`,
        args: [
          legacyAt,
          officialAt,
          legacyAt,
          officialAt,
          legacyAt,
          officialAt,
          legacyHost,
          OFFICIAL_WWW_HOST,
          legacyLike,
          legacyLike,
          legacyLike
        ]
      });
      seedStmts.push({
        sql: "INSERT INTO settings(k, v) VALUES('schema_paav_v4_co_ke_emails', '1') ON CONFLICT(k) DO UPDATE SET v='1'",
        args: []
      });
      seedStmts.push({
        sql: "INSERT INTO settings(k, v) VALUES('schema_paav_v5_admissions_school_email', '1') ON CONFLICT(k) DO UPDATE SET v='1'",
        args: []
      });
      seedStmts.push({
        sql: "INSERT INTO settings(k, v) VALUES('schema_paav_v6_official_domain_co_ke', '1') ON CONFLICT(k) DO UPDATE SET v='1'",
        args: []
      });

      if (seedStmts.length > 0) {
        await db.batch(seedStmts, 'write');
      }
    } catch (outerErr) {
      ready = null;
      console.warn('[DB Init] Schema migration notice:', outerErr?.message);
    }
  })());
};

const isSchemaErrorMsg = (msg = '') =>
  msg.includes('no such table') || msg.includes('no such column') || msg.includes('has no column');

const isTransientDbErrorMsg = (msg = '') => {
  const low = String(msg || '').toLowerCase();
  return (
    low.includes('failed to fetch') ||
    low.includes('fetch failed') ||
    low.includes('network') ||
    low.includes('client is closed') ||
    low.includes('hrana_closed_error') ||
    low.includes('cannot perform i/o') ||
    low.includes('econnreset') ||
    low.includes('etimedout') ||
    low.includes('socket') ||
    low.includes('502') ||
    low.includes('503') ||
    low.includes('504')
  );
};

export const q = async (sql, args = []) => {
  await init();
  try {
    const res = await db.execute({ sql, args });
    return res?.rows || [];
  } catch (err) {
    const msg = String(err?.message || '');
    if (isSchemaErrorMsg(msg)) {
      try {
        await init(true);
        const retryRes = await db.execute({ sql, args });
        return retryRes?.rows || [];
      } catch (retryErr) {
        console.warn('[DB Retry Notice]:', retryErr?.message);
      }
    } else if (isTransientDbErrorMsg(msg)) {
      try {
        resetDbClient();
        const retryRes = await getDb().execute({ sql, args });
        return retryRes?.rows || [];
      } catch (retryErr) {
        console.warn('[DB Transient Retry Notice]:', retryErr?.message);
      }
    } else {
      console.warn('[DB Query Notice]:', msg);
    }
    return [];
  }
};

export const qWrite = async (sql, args = []) => {
  await init();
  try {
    return await db.execute({ sql, args });
  } catch (err) {
    const msg = String(err?.message || '');
    if (isSchemaErrorMsg(msg)) {
      await init(true);
      return await db.execute({ sql, args });
    }
    if (isTransientDbErrorMsg(msg)) {
      resetDbClient();
      await new Promise(r => setTimeout(r, 150));
      return await getDb().execute({ sql, args });
    }
    throw err;
  }
};

export const qBatchWrite = async (stmts = [], mode = 'write') => {
  if (!Array.isArray(stmts) || stmts.length === 0) return [];
  await init();
  try {
    return await getDb().batch(stmts, mode);
  } catch (err) {
    const msg = String(err?.message || '');
    if (isSchemaErrorMsg(msg)) {
      await init(true);
      return await getDb().batch(stmts, mode);
    }
    if (isTransientDbErrorMsg(msg)) {
      resetDbClient();
      await new Promise(r => setTimeout(r, 180));
      try {
        return await getDb().batch(stmts, mode);
      } catch (retryErr) {
        // Fallback: execute statements sequentially in case interactive write batch is blocked/interrupted
        const results = [];
        for (const s of stmts) {
          results.push(await getDb().execute(s));
        }
        return results;
      }
    }
    throw err;
  }
};

export const S = async () => {
  const dynamicDefaults = {
    ...D,
    founded: `${FOUNDING_YEAR} (${getYearsOfExistence()} Years of Impact)`
  };
  try {
    const settings = await q('SELECT k,v FROM settings');
    const merged = {
      ...dynamicDefaults,
      ...Object.fromEntries(settings.map(r => [r.k, sanitizeOfficialText(r.v)]))
    };
    if (merged.founded) merged.founded = syncHeritageYearsText(merged.founded);
    if (merged.about) merged.about = syncHeritageYearsText(merged.about);
    merged.email = normalizeOfficialEmail(merged.email, OFFICIAL_DEFAULT_EMAIL);
    merged.careers_email = normalizeOfficialEmail(merged.careers_email, OFFICIAL_DEFAULT_EMAIL);
    if (merged.admin_email) merged.admin_email = normalizeOfficialEmail(merged.admin_email, 'admin@paav-gitomboschool.co.ke');
    if (merged.admin_recovery_email) merged.admin_recovery_email = normalizeOfficialEmail(merged.admin_recovery_email, 'admin@paav-gitomboschool.co.ke');
    return merged;
  } catch {
    return dynamicDefaults;
  }
};

export const normalizeMediaMime = (rawMime = '', rawName = '') => {
  const name = String(rawName || '').toLowerCase().trim();
  let mime = String(rawMime || '').toLowerCase().trim();

  if (!mime || mime === 'application/octet-stream') {
    if (name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.jfif')) mime = 'image/jpeg';
    else if (name.endsWith('.png')) mime = 'image/png';
    else if (name.endsWith('.webp')) mime = 'image/webp';
    else if (name.endsWith('.gif')) mime = 'image/gif';
    else if (name.endsWith('.svg')) mime = 'image/svg+xml';
    else if (name.endsWith('.avif')) mime = 'image/avif';
    else if (name.endsWith('.bmp')) mime = 'image/bmp';
    else if (name.endsWith('.ico')) mime = 'image/x-icon';
    else if (name.endsWith('.heic') || name.endsWith('.heif')) mime = 'image/heic';
    else if (name.endsWith('.pdf')) mime = 'application/pdf';
    else if (name.endsWith('.mp4') || name.endsWith('.m4v')) mime = 'video/mp4';
    else if (name.endsWith('.webm')) mime = 'video/webm';
    else if (name.endsWith('.ogg') || name.endsWith('.ogv')) mime = 'video/ogg';
    else if (name.endsWith('.mov')) mime = 'video/quicktime';
    else if (name.endsWith('.3gp')) mime = 'video/3gpp';
    else if (name.endsWith('.mkv')) mime = 'video/x-matroska';
    else if (name.endsWith('.avi')) mime = 'video/x-msvideo';
  }

  if (mime === 'image/jpg' || mime === 'image/pjpeg') mime = 'image/jpeg';
  if (mime === 'image/x-png') mime = 'image/png';
  return mime;
};

const MEDIA_CHUNK_BYTES = 512 * 1024;

const storeMediaBytes = async (mime, uint8, { fileName = '', visualHint = '' } = {}) => {
  await init();
  const totalSize = uint8.byteLength;
  const cleanName = String(fileName || '').trim();
  const cleanHint = String(visualHint || '').trim();
  if (totalSize <= MEDIA_CHUNK_BYTES) {
    const r = await qWrite(
      'INSERT INTO images(mime, data, is_chunked, total_size, chunk_size, total_chunks, filename, visual_hint) VALUES(?, ?, 0, ?, ?, 1, ?, ?)',
      [mime, uint8, totalSize, totalSize, cleanName, cleanHint]
    );
    let id = r?.lastInsertRowid;
    if (id == null) {
      const [maxRow] = await q('SELECT MAX(id) AS id FROM images');
      id = maxRow?.id;
    }
    return id != null ? '/img/' + String(id) : null;
  }

  const totalChunks = Math.ceil(totalSize / MEDIA_CHUNK_BYTES);
  const r = await qWrite(
    'INSERT INTO images(mime, data, is_chunked, total_size, chunk_size, total_chunks, filename, visual_hint) VALUES(?, NULL, 1, ?, ?, ?, ?, ?)',
    [mime, totalSize, MEDIA_CHUNK_BYTES, totalChunks, cleanName, cleanHint]
  );
  let id = r?.lastInsertRowid;
  if (id == null) {
    const [maxRow] = await q('SELECT MAX(id) AS id FROM images');
    id = maxRow?.id;
  }
  if (id == null) return null;
  const mediaId = Number(id);
  for (let i = 0; i < totalChunks; i++) {
    const slice = uint8.subarray(i * MEDIA_CHUNK_BYTES, Math.min(totalSize, (i + 1) * MEDIA_CHUNK_BYTES));
    await qWrite(
      'INSERT OR REPLACE INTO media_chunks(media_id, chunk_index, data) VALUES(?, ?, ?)',
      [mediaId, i, slice]
    );
  }
  return '/img/' + String(mediaId);
};

export const syncPhotoToPictorial = async ({
  image,
  schoolId = 0,
  explicitCategory = '',
  fileName = '',
  title = '',
  caption = '',
  sectionHint = 'gallery'
} = {}) => {
  if (sectionHint && sectionHint !== 'gallery') return null;
  if (!isValidPictorialImageUrl(image)) return null;
  const imgUrl = String(image).trim();
  await init();

  let resolvedFileName = String(fileName || '').trim();
  const imgMatch = imgUrl.match(/^\/img\/(\d+)(?:\?.*)?$/);
  if (imgMatch) {
    const imgId = Number(imgMatch[1]);
    const [imgMeta] = await q(
      'SELECT id, mime, filename, total_size, COALESCE(LENGTH(data), 0) AS data_len FROM images WHERE id=?',
      [imgId]
    );
    if (!imgMeta) return null;
    const mime = String(imgMeta.mime || '').toLowerCase();
    if (mime && !mime.startsWith('image/')) return null;
    const byteSize = Math.max(Number(imgMeta.total_size || 0), Number(imgMeta.data_len || 0));
    if (byteSize > 0 && byteSize < 32) return null;
    if (!resolvedFileName && imgMeta.filename) resolvedFileName = String(imgMeta.filename);
  }

  const rawCat = String(explicitCategory || '').trim();
  const exactCat = PICTORIAL_CATEGORIES.find(c => c.toLowerCase() === rawCat.toLowerCase());
  const category = exactCat || normalizePictorialCategory(rawCat) || 'Campus & Facilities';

  const finalTitle = derivePhotoTitle({
    title,
    fileName: resolvedFileName,
    imageUrl: imgUrl,
    sectionHint: 'gallery',
    category
  });
  const finalCaption = String(caption || '').trim().slice(0, 260);
  const cleanSchoolId = Number(schoolId) || 0;

  const ins = await qWrite(
    'INSERT INTO photos(school_id, category, image, title, caption, source_section) VALUES(?, ?, ?, ?, ?, ?)',
    [cleanSchoolId, category, imgUrl, finalTitle, finalCaption, 'gallery']
  );
  return { id: ins?.lastInsertRowid ? Number(ins.lastInsertRowid) : null, category };
};

export const saveImg = async (f, meta = {}) => {
  if (!f || typeof f !== 'object' || !f.size) return null;
  const mime = normalizeMediaMime(f.type, f.name);
  if (!mime.startsWith('image/')) {
    console.warn('[saveImg] Unsupported image type:', f.type, 'filename:', f.name);
    return null;
  }
  const MAX_IMG_SIZE = 50 * 1024 * 1024;
  if (f.size > MAX_IMG_SIZE) {
    console.warn(`[saveImg] Image file size (${(f.size / (1024 * 1024)).toFixed(1)}MB) exceeds the 50MB limit.`);
    return null;
  }
  try {
    const uint8 = new Uint8Array(await f.arrayBuffer());
    return await storeMediaBytes(mime, uint8, {
      fileName: f.name || meta.fileName || '',
      visualHint: meta.visualHint || ''
    });
  } catch (err) {
    console.error('[saveImg Storage Notice]:', err?.message);
    return null;
  }
};

export const saveVideo = async f => {
  if (!f || typeof f !== 'object' || !f.size) return null;
  const mime = normalizeMediaMime(f.type, f.name);
  if (!mime.startsWith('video/')) {
    console.warn('[saveVideo] Unsupported video format:', f.type, 'filename:', f.name);
    return null;
  }
  const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
  if (f.size > MAX_VIDEO_SIZE) {
    console.warn(`[saveVideo] Video file size (${(f.size / (1024 * 1024)).toFixed(1)}MB) exceeds 100MB limit.`);
    return null;
  }
  try {
    const uint8 = new Uint8Array(await f.arrayBuffer());
    return await storeMediaBytes(mime, uint8);
  } catch (err) {
    console.error('[saveVideo Storage Notice]:', err?.message);
    return null;
  }
};

export const DEFAULT_SCHOOLS = [
  {
    id: 4,
    slug: 'paav-ecde',
    name: 'ECD Education',
    category: 'ECDE LEVEL',
    level: 'Playgroup, Pre-primary 1 & 2',
    tagline: 'Play-based discovery, early literacy, numeracy & joyful socialization',
    color: '#DF9B28',
    image: '/images/campus/level-ecde.png',
    phone: '+254 758 922 915',
    email: 'info@paav-gitomboschool.co.ke',
    welcome: 'At PAAV Gitombo, we understand that through playing, children experiment with ideas, practice social skills, and make sense of the world.',
    about: 'Our qualified and dedicated ECDE teachers deliberately design fun and engaging lessons to help our young children develop the necessary skills in their various learning areas: Language and Literacy (storytelling, singing songs, and letter recognition), Mathematics / Numeracy skills (counting, sorting, classifying, and measuring), Creative Arts and Expression (painting, drawing, modeling with clay, music, dancing, and pretend play), Psychomotor Skills Development (running, jumping, catching balls), and Environmental Activities.',
    mission: 'To nurture early curiosity, foundational literacy and numeracy, motor skills, and joyful confidence in a safe, Christ-centred day-school environment.',
    vision: 'Every young child in Gitombo given a vibrant, healthy, and hope-filled start in life.',
    founded: '2014',
    learners: '50 Children',
    boarders: 'Day School (Meals Provided)',
    day_scholars: '50 Day Learners',
    ratio: '1:12',
    location: "Gitombo 'B', Komothai, Kiambu County, Kenya",
    maps_url: DEFAULT_MAPS_URL,
    admin_name: 'ECDE Lead Coordinator',
    fees_url: '/donate',
    sort: 1
  },
  {
    id: 3,
    slug: 'paav-primary',
    name: 'Primary School',
    category: 'PRIMARY SCHOOL LEVEL',
    level: 'Grades 1, 2, 3, 4, 5, and 6',
    tagline: 'Lower Primary (Grades 1–3) & Upper Primary (Grades 4–6) CBC & KPSEA',
    color: '#801020',
    image: '/images/campus/level-primary.png',
    phone: '+254 758 922 915',
    email: 'info@paav-gitomboschool.co.ke',
    welcome: 'Building foundational competencies, critical thinking, collaboration, and godly character across Grades 1 to 6.',
    about: 'In Lower Primary (Grades 1–3, Ages 6–9), our learning environment provides a gentle transition from pre-primary using guided play and locally available materials across English Language, Kiswahili Language, Mathematical, Environmental, CRE, and Creative Activities. In Upper Primary (Grades 4–6, Ages 10–12), we encourage learners to think critically, collaborate on projects, and use digital tools for research across English, Kiswahili, Mathematics, Science & Technology, Social Studies, CRE, Agriculture & Nutrition, and Creative Arts & Sports, culminating in the KNEC KPSEA assessment at the end of Grade 6.',
    mission: 'To remove rural barriers to education by pairing practical CBC primary instruction with nutritious daily meals, textbooks, ICT literacy, and Christian mentorship.',
    vision: 'Confident, articulate, and compassionate primary learners grounded in faith and excellence.',
    founded: '2015',
    learners: '120 Pupils',
    boarders: 'Day School (Meals & Textbooks)',
    day_scholars: '120 Day Learners',
    ratio: '1:15',
    location: "Gitombo 'B', Komothai, Kiambu County, Kenya",
    maps_url: DEFAULT_MAPS_URL,
    admin_name: 'Primary School Headteacher',
    fees_url: '/donate',
    sort: 2
  },
  {
    id: 2,
    slug: 'paav-junior',
    name: 'Junior School',
    category: 'JUNIOR SCHOOL LEVEL',
    level: 'Grades 7, 8, and 9 (Ages 12 – 14)',
    tagline: 'Learner-centered inquiry, 9 mandatory CBC subjects & KJSEA career guidance',
    color: '#141925',
    image: '/images/campus/level-junior.png',
    phone: '+254 758 922 915',
    email: 'info@paav-gitomboschool.co.ke',
    welcome: 'At Junior School level, we encourage our children to explore their talents and interests through learner-centered discovery.',
    about: 'Officially registered in 2022 as PAAV-Gitombo Community Primary and Junior School, our Junior School (Ages 12–14, Grades 7, 8, and 9) focuses on Learner-Centered Learning (teachers acting as facilitators guiding projects and research), Competency-Based Learning (critical thinking, communication, creativity, and digital literacy), and Career Guidance. All learners study the 9 mandatory CBC learning areas: English, Kiswahili, Mathematics, Integrated Science, Social Studies, Pre-technical Studies, Agriculture & Nutrition, Christian Religious Education (CRE), and Creative Arts and Sports — culminating in the KNEC KJSEA assessment for placement into Senior School pathways (STEM, Social Sciences, or Arts and Sports Science).',
    mission: 'To guide Grades 7–9 day learners through project-based assessments, digital literacy, and career guidance for informed Senior School placement.',
    vision: 'Raising not just scholars, but godly leaders equipped for Senior School and beyond.',
    founded: '2022',
    learners: '60 Students',
    boarders: 'Day School (Labs, Meals & Books)',
    day_scholars: '60 Day Learners',
    ratio: '1:15',
    location: "Gitombo 'B', Komothai, Kiambu County, Kenya",
    maps_url: DEFAULT_MAPS_URL,
    admin_name: 'Junior School Coordinator',
    fees_url: '/donate',
    sort: 3
  }
];

export const schools = async () => {
  const rows = await q('SELECT id, slug, name, category, tagline, level, color, image, phone, email, welcome, about, mission, vision, founded, learners, boarders, day_scholars, ratio, sort, admin_name, location, maps_url, fees_url FROM schools ORDER BY sort,id');
  return rows && rows.length > 0
    ? rows.map(r => ({ ...r, email: normalizeOfficialEmail(r.email, OFFICIAL_DEFAULT_EMAIL) }))
    : DEFAULT_SCHOOLS;
};

export const emailAccounts = async () => {
  const rows = await q('SELECT id, email, display_name, department, forward_to, auto_reply, can_login, role, is_active, created FROM email_accounts ORDER BY id ASC');
  return (rows || []).map(r => ({
    ...r,
    email: normalizeOfficialEmail(r.email, OFFICIAL_DEFAULT_EMAIL),
    forward_to: sanitizeOfficialText(r.forward_to || ''),
    auto_reply: sanitizeOfficialText(r.auto_reply || '')
  }));
};

export const getSchool = async slug => {
  const key = String(slug || '').trim();
  if (!key || key === '0' || key === 'all') return null;
  if (/^\d+$/.test(key)) {
    const idNum = Number(key);
    const [byId] = await q('SELECT id, slug, name, category, tagline, level, color, image, phone, email, welcome, about, mission, vision, founded, learners, boarders, day_scholars, ratio, sort, admin_name, location, maps_url, fees_url FROM schools WHERE id=?', [idNum]);
    const found = byId || DEFAULT_SCHOOLS.find(x => x.id === idNum) || null;
    return found ? { ...found, email: normalizeOfficialEmail(found.email, OFFICIAL_DEFAULT_EMAIL) } : null;
  }
  const [s] = await q('SELECT id, slug, name, category, tagline, level, color, image, phone, email, welcome, about, mission, vision, founded, learners, boarders, day_scholars, ratio, sort, admin_name, location, maps_url, fees_url FROM schools WHERE slug=?', [key]);
  const found = s || DEFAULT_SCHOOLS.find(x => x.slug === key) || null;
  return found ? { ...found, email: normalizeOfficialEmail(found.email, OFFICIAL_DEFAULT_EMAIL) } : null;
};

export const SF = [
  'name', 'category', 'tagline', 'level', 'location', 'maps_url', 'color', 'image', 'phone', 'email',
  'welcome', 'about', 'mission', 'vision', 'founded', 'learners', 'boarders', 'day_scholars', 'ratio',
  'admin_name', 'fees_url'
];

export function DEFAULT_GLANCE_METRICS(yrsNow = `${getYearsOfExistence()}+`) {
  return [
    { id: 1, stat_value: '220+', stat_label: 'Learners', stat_desc: 'Enrolled across ECD, Primary & Junior School', sort: 1 },
    { id: 2, stat_value: '1,500+', stat_label: 'People Impacted', stat_desc: 'Families & residents across Gitombo Village', sort: 2 },
    { id: 3, stat_value: '2', stat_label: 'Square KMs', stat_desc: "Gitombo 'B', Komothai community reach (40 km from Nairobi)", sort: 3 },
    { id: 4, stat_value: '3', stat_label: 'Core Initiatives', stat_desc: 'Sunday School, Sponsorship Program & Pillars Ministry', sort: 4 },
    { id: 5, stat_value: '20+', stat_label: 'Teachers & Staff', stat_desc: 'Dedicated CBC educators, IT & music mentors', sort: 5 },
    { id: 6, stat_value: '25+', stat_label: 'Sponsored Graduates', stat_desc: 'External high school & college scholars (6 college grads 2025–26)', sort: 6 }
  ];
}

export const getGlanceMetrics = async () => {
  const yrsNow = `${getYearsOfExistence()}+`;
  try {
    const rows = await q('SELECT * FROM glance_metrics ORDER BY sort ASC, id ASC');
    if (rows && rows.length > 0) return rows.map(r => normalizeGlanceMetricRow(r));
  } catch {}
  return DEFAULT_GLANCE_METRICS(yrsNow);
};

export const getAdmins = async () => {
  try {
    return await q('SELECT id, name, email, role, school_id, school_name, phone, is_active, created_at FROM admins ORDER BY id ASC');
  } catch {
    return [];
  }
};

export const getPictorialPhotoKey = (p) => String(p?.id != null && p.id !== '' ? p.id : p?.image || '').trim();

export const getPhotos = async (category = null, school_id = 0) => {
  try {
    let sql = 'SELECT p.*, s.name AS school_name, s.slug AS school_slug FROM photos p LEFT JOIN schools s ON s.id = p.school_id';
    const args = [];
    const conds = [];
    if (category && category !== 'All') {
      conds.push('p.category = ?');
      args.push(category);
    }
    if (school_id) {
      conds.push('(p.school_id = 0 OR p.school_id = ?)');
      args.push(Number(school_id));
    }
    if (conds.length > 0) {
      sql += ' WHERE ' + conds.join(' AND ');
    }
    sql += ' ORDER BY p.id DESC';
    const [rows, likeRows, commentRows] = await Promise.all([
      q(sql, args),
      q('SELECT photo_key, likes_count FROM photo_likes').catch(() => []),
      q("SELECT id, photo_key, author_name, author_role, comment, created_at FROM photo_comments WHERE status='published' ORDER BY id DESC LIMIT 500").catch(() => [])
    ]);

    const likesMap = new Map();
    for (const lr of (likeRows || [])) {
      likesMap.set(String(lr.photo_key || '').trim(), Math.max(0, Number(lr.likes_count || 0)));
    }
    const commentsMap = new Map();
    for (const cr of (commentRows || [])) {
      const k = String(cr.photo_key || '').trim();
      if (!k) continue;
      if (!commentsMap.has(k)) commentsMap.set(k, []);
      commentsMap.get(k).push({
        id: Number(cr.id),
        author_name: String(cr.author_name || 'Community Friend'),
        author_role: String(cr.author_role || 'Visitor'),
        comment: String(cr.comment || ''),
        created_at: String(cr.created_at || '')
      });
    }

    const baseList = (rows && rows.length > 0 ? rows : DEFAULT_PHOTOS);
    return baseList.map((p, idx) => {
      const key = getPictorialPhotoKey(p) || `default-${idx + 1}`;
      const list = commentsMap.get(key) || [];
      return {
        ...p,
        photo_key: key,
        likes_count: likesMap.get(key) || 0,
        comments_count: list.length,
        comments: list
      };
    });
  } catch {
    return DEFAULT_PHOTOS.map((p, idx) => ({
      ...p,
      photo_key: getPictorialPhotoKey(p) || `default-${idx + 1}`,
      likes_count: 0,
      comments_count: 0,
      comments: []
    }));
  }
};

export const stats = o => [
  ['Campus Learners', o.learners],
  ['Scholarships', o.boarders],
  ['Educators & Staff', o.teachers],
  ['Class Ratio', o.ratio],
  ['Primary CBC', o.kpsea_perf || 'Grade 6 KPSEA'],
  ['Junior CBC', o.kjsea_perf || 'Grade 9 KJSEA'],
  ['Senior Campaign', getSeniorAssessmentInfo().performance],
  ['Founded', o.founded]
].filter(x => x[1]);

export const DEFAULT_VIDEOS = [
  {
    id: 1,
    school_id: 0,
    title: 'Welcome to Hope Gitombo & PAAV-Gitombo Community School — Founder Wanjiru Mukunga',
    youtube_url: 'https://www.youtube.com/watch?v=EuZuPsMAtvE',
    category: 'Founder’s Vision',
    description: 'Founder and Director Wanjiru (“Wanji”) Mukunga shares how God birthed PAAV-Gitombo Community School from a 3-student mabati classroom into a thriving ministry of Christ-centered education and community transformation.',
    thumbnail: '/images/campus/founder-wanjiru-class.jpg',
    featured: 1,
    sort: 1
  },
  {
    id: 2,
    school_id: 0,
    title: 'Chaplain Wanji: Meet the Children & Teachers of Gitombo, Kenya',
    youtube_url: 'https://www.youtube.com/watch?v=QM2gufpR0g4',
    category: 'Student Stories',
    description: 'Discover how daily nutritious meals, textbooks, Sunday School discipleship, and Competency-Based Curriculum (CBC) instruction are breaking cycles of rural poverty in Gitombo Village.',
    thumbnail: '/images/campus/hero-prayer.jpg',
    featured: 1,
    sort: 2
  },
  {
    id: 3,
    school_id: 0,
    title: 'Journey to Gitombo — Walk With Us Across Our Classrooms & Community',
    youtube_url: 'https://www.youtube.com/watch?v=1ktZO2vGZ6k',
    category: 'Campus & Village Tour',
    description: 'Walk alongside partners and teachers in Gitombo ‘B’, Kiambu County to witness our ECDE, Primary, and Junior School learners, clean water project, and Senior School expansion vision.',
    thumbnail: '/images/campus/hero-whole-school.jpg',
    featured: 1,
    sort: 3
  }
];

export const DEFAULT_JOBS = [
  {
    id: 1,
    school_id: 2,
    title: 'Junior School Integrated Science & Pre-Technical Studies Teacher (TSC Registered)',
    department: 'Academic — Junior School (Grades 7–9)',
    category: 'Teaching',
    contract_type: 'Full-Time',
    location: "Gitombo 'B', Kiambu County",
    description: 'PAAV-Gitombo Community School invites applications from passionate, Christ-centered, TSC-registered educators to facilitate Integrated Science, Mathematics, or Pre-technical Studies in our growing Junior School (Grades 7, 8, and 9) and prepare learners for KJSEA.',
    requirements: 'Diploma or Bachelor of Education (Science / Technical), active TSC registration, strong hands-on CBC project facilitation skills, and genuine commitment to mentoring learners in Christian character.',
    deadline: 'Rolling Applications',
    status: 'open'
  },
  {
    id: 2,
    school_id: 3,
    title: 'Upper Primary CBC Educator — Agriculture, Nutrition & Languages',
    department: 'Academic — Primary School (Grades 4–6)',
    category: 'Teaching',
    contract_type: 'Full-Time',
    location: "Gitombo 'B', Kiambu County",
    description: 'Seeking a dedicated Upper Primary educator to guide Grades 4–6 pupils in collaborative CBC projects, KPSEA preparation, and co-curricular clubs such as our vibrant 4K Agriculture or Thursday Debate Club.',
    requirements: 'P1 / Diploma in Primary Teacher Education (DPTE), active TSC number, demonstrated excellence in learner-centered CBC delivery, and passion for holistic rural child development.',
    deadline: 'Rolling Applications',
    status: 'open'
  },
  {
    id: 3,
    school_id: 4,
    title: 'ECDE Early Childhood Educator (Playgroup, PP1 & PP2)',
    department: 'Academic — ECDE Centre',
    category: 'Teaching',
    contract_type: 'Full-Time',
    location: "Gitombo 'B', Kiambu County",
    description: 'Design joyful, play-based lessons across Language & Literacy, Numeracy, Creative Arts, Psychomotor Skills, and Environmental Activities for our youngest learners in Gitombo.',
    requirements: 'Certificate or Diploma in Early Childhood Development Education (ECDE), TSC registration, warmth, patience, and experience in phonics, storytelling, and creative play.',
    deadline: 'Rolling Applications',
    status: 'open'
  }
];

export const getVideos = async (school_id = 0) => {
  const rows = school_id
    ? await q('SELECT v.*, s.name as sname FROM videos v LEFT JOIN schools s ON s.id=v.school_id WHERE v.school_id=0 OR v.school_id=? ORDER BY v.id DESC', [Number(school_id)])
    : await q('SELECT v.*, s.name as sname FROM videos v LEFT JOIN schools s ON s.id=v.school_id ORDER BY v.id DESC');
  const list = rows && rows.length > 0 ? rows : DEFAULT_VIDEOS;
  return list.map(v => ({
    ...v,
    title: syncHeritageYearsText(v.title),
    description: syncHeritageYearsText(v.description)
  }));
};

export const getJobs = async () => {
  const rows = await q("SELECT * FROM jobs WHERE status = 'open' ORDER BY id DESC");
  return rows && rows.length > 0 ? rows : DEFAULT_JOBS;
};

export const getJobApplications = async () => {
  return await q('SELECT a.*, j.title as job_name FROM job_applications a LEFT JOIN jobs j ON j.id=a.job_id ORDER BY a.id DESC');
};

export const DEFAULT_LEADERSHIP = [
  {
    id: 1,
    school_id: 0,
    role: 'Founder & Director',
    name: 'Wanjiru “Wanji” Mukunga',
    title: 'Founder & Director, PAAV-Gitombo Community School & President, Hope Gitombo',
    quote: 'At PAAV Gitombo Community School, education goes beyond classrooms—it’s a ministry of hope. We believe in raising not just scholars, but godly leaders.',
    message: 'PAAV-Gitombo Community School was birthed from a dream God placed in my heart in 2003 at Denver Seminary to adopt, empower, and transform my childhood village of Gitombo. After partnering with the community and True Impact Ministries to drill an 820-foot clean water borehole in August 2013, we opened our school doors in 2014 to three young learners and one teacher in a simple mabati classroom.\n\nToday, by God’s grace and the generosity of partners worldwide, over 230 children across ECDE, Primary, and Junior School receive Christ-centered CBC education, two nutritious meals daily in Baraka House, textbooks, music, ICT training, and spiritual mentorship — and we are now stepping out in faith to build Gitombo’s very first Senior School.',
    image: '/images/campus/founder-wanjiru-class.jpg',
    sort: 1
  },
  {
    id: 2,
    school_id: 3,
    role: 'Head Teacher',
    name: 'Samuel Kivwalu',
    title: 'Head Teacher, PAAV-Gitombo Community Primary & Junior School (Joined 2018)',
    quote: 'Through God’s Grace, I have been proud to lead an able, competent, and dedicated group of teachers as we have done our best to help our learners.',
    message: 'Having joined PAAV-Gitombo in 2018 right after graduating from college, I have watched our learners flourish academically, spiritually, and socially. Alongside leading our teaching faculty across ECDE, Primary, and Junior School, it is a joy to shepherd men and women through the Pillars Program Bible study and mentor our learners toward godly character.',
    image: '/images/campus/staff-team-1.jpg',
    sort: 2
  },
  {
    id: 3,
    school_id: 0,
    role: 'Operations Manager',
    name: 'James Macharia Kiarii',
    title: 'Operations Manager & PAAV Boot Camp Mentor (Born & Raised in Gitombo)',
    quote: 'Working with Wanjiru at PAAV has inspired me to drive meaningful change in this community through education, sponsorship mentorship, and stewardship.',
    message: 'Born, raised, and educated in Gitombo before attending high school and university elsewhere, I know firsthand what clean water, nutritious meals, and quality education mean to our families. Since 2023, I have overseen campus operations and walked closely with our sponsored secondary and college scholars during the 4–6 month PAAV Boot Camp as they apply for scholarships, HELB loans, and tertiary placements.',
    image: '/images/campus/staff-team-2.jpg',
    sort: 3
  },
  {
    id: 4,
    school_id: 0,
    role: 'Administration & Family Liaison',
    name: 'Jescah Chiteri',
    title: 'Personal Assistant to the Director & PAAV Parent (Since 2022)',
    quote: 'I’m proud to contribute to the school’s mission of improving children’s lives through education, and supporting communication across our staff and parents.',
    message: 'As Personal Assistant to the Director and a proud PAAV-Gitombo parent since April 2022, I coordinate daily school administration, family outreach, and hospitality so every teacher, learner, and visiting partner experiences the warmth of our school family.',
    image: '/images/campus/founder-students.jpg',
    sort: 4
  }
];

export const getLeadershipMessages = async (school_id = 0) => {
  try {
    const rows = school_id
      ? await q(
          'SELECT l.*, s.name as sname FROM leadership_messages l LEFT JOIN schools s ON s.id=l.school_id WHERE l.is_active=1 AND (l.school_id=0 OR l.school_id=?) ORDER BY l.sort ASC, l.id DESC',
          [Number(school_id)]
        )
      : await q('SELECT l.*, s.name as sname FROM leadership_messages l LEFT JOIN schools s ON s.id=l.school_id WHERE l.is_active=1 ORDER BY l.sort ASC, l.id DESC');
    return Array.isArray(rows) && rows.length > 0 ? rows : DEFAULT_LEADERSHIP;
  } catch (err) {
    console.warn('[getLeadershipMessages error]:', err?.message);
    return DEFAULT_LEADERSHIP;
  }
};

export const DEFAULT_QUICK_LINKS = [
  { id: 1, title: 'Donate & Build Senior School', url: '/donate', category: 'Give & Support', description: 'Give via Tai Sacco M-Pesa (644700), Equity Bank (247247), or internationally via Hope Gitombo', sort: 1 },
  { id: 2, title: 'PAAV@10 Milestone Report (PDF)', url: '/docs/PAAV-10-GREAT-YEARS-Gitombo.pdf', category: 'Impact Report', description: 'Read our official 10 Great Years journey report chronicling God’s faithfulness in Gitombo', sort: 2 },
  { id: 3, title: 'Hope Gitombo International', url: 'https://www.hopegitombo.org/', category: 'Global Partner', description: 'Visit our US 501(c)(3) partner organization supporting sponsorships & village initiatives', sort: 3 },
  { id: 4, title: 'Our Story in Pictures (Gallery)', url: '/pictorial', category: 'Media', description: 'Explore classroom moments, music, 4K agriculture, Karura trips, and graduations', sort: 4 },
  { id: 5, title: '4K Club, Debate, Music & ICT', url: '/co-curricular', category: 'Extracurricular', description: 'Hands-on agriculture, Thursday debates, descant recorders, chess, sports, and computer lab', sort: 5 },
  { id: 6, title: 'Academic Calendar & Events', url: '/quick-links/term-dates', category: 'Calendar', description: 'CBC term dates, Sunday School, Bible Week, school camps, and closing ceremonies', sort: 6 },
  { id: 7, title: 'Join Our Team (Careers)', url: '/careers', category: 'Careers', description: 'Explore teaching and ministry opportunities at PAAV-Gitombo (info@paav-gitomboschool.co.ke)', sort: 7 },
  { id: 8, title: 'Privacy & Child Safeguarding', url: '/privacy', category: 'Governance', description: 'Kenya Data Protection Act 2019 (ODPC) compliance and learner privacy standards', sort: 8 }
];

export const getQuickLinks = async () => {
  try {
    const rows = await q('SELECT * FROM quick_links WHERE is_active=1 ORDER BY sort ASC, id ASC');
    return rows && rows.length > 0 ? rows : DEFAULT_QUICK_LINKS;
  } catch {
    return DEFAULT_QUICK_LINKS;
  }
};

export const DEFAULT_EXAM_RESULTS = [
  {
    id: 1,
    exam_category: 'national',
    school_id: 3,
    school_name: 'PAAV-Gitombo Primary School',
    exam_name: 'KPSEA (Kenya Primary School Education Assessment — Grade 6)',
    academic_year: '2025 / 2026',
    cohort_size: 'Grade 6 Primary Cohort',
    mean_grade: '100% Junior School Transition',
    performance_breakdown: 'Comprehensive school-based assessments (SBA) and national KPSEA competency mastery across all Upper Primary learning areas.',
    top_subjects: 'English, Kiswahili, Mathematics, Science & Technology, Agriculture & Nutrition, CRE, Creative Arts & Sports',
    summary_notes: 'Every learner supported with textbooks, ICT access, and daily nutritious meals.',
    is_published: 1,
    sort: 1
  },
  {
    id: 2,
    exam_category: 'national',
    school_id: 2,
    school_name: 'PAAV-Gitombo Junior School',
    exam_name: 'KJSEA (Kenya Junior School Education Assessment — Grade 9)',
    academic_year: '2026',
    cohort_size: 'Grade 9 Pioneer Class',
    mean_grade: 'Pathway Readiness & SBA Mastery',
    performance_breakdown: 'Project-based and practical school-based assessments across Grades 7, 8, and 9 combined with individualized Senior School career guidance.',
    top_subjects: 'Integrated Science, Pre-technical Studies, Agriculture & Nutrition, Mathematics, Languages, CRE & Creative Arts',
    summary_notes: 'Determines placement into STEM, Social Sciences, or Arts & Sports Science pathways in Senior School.',
    is_published: 1,
    sort: 2
  },
  {
    id: 3,
    exam_category: 'national',
    school_id: 1,
    school_name: 'PAAV Sponsorship Program',
    exam_name: 'Secondary & Tertiary Scholarship Progression',
    academic_year: '2025 – 2026',
    cohort_size: '25+ Sponsored High School & College Scholars',
    mean_grade: '6 College Graduates (2025–2026 Cohort)',
    performance_breakdown: '100% of tuition and boarding fees funded by PAAV for high-achieving students from financially disadvantaged Gitombo families.',
    top_subjects: 'University & Tertiary Diplomas, Technical Courses, Education, Healthcare & Business',
    summary_notes: 'A majority of sponsored secondary scholars have successfully progressed into colleges across Kenya.',
    is_published: 1,
    sort: 3
  },
  {
    id: 4,
    exam_category: 'internal',
    school_id: 0,
    school_name: 'All CBC Levels',
    exam_name: 'Continuous School-Based Competency & Practical Portfolio Evaluations',
    academic_year: '2026',
    cohort_size: '230+ ECDE, Primary & Junior Learners',
    mean_grade: 'Holistic Growth',
    performance_breakdown: 'Hands-on evaluation of literacy, numeracy, computer training, 4K agriculture, debate rhetoric, and musical instrument proficiency.',
    top_subjects: 'ICT Digital Literacy, 4K Agriculture, Public Speaking, Music (Recorder/Keyboard) & CRE',
    summary_notes: 'Aligned with KICD and KNEC Competency-Based Curriculum standards.',
    is_published: 1,
    sort: 4
  }
];

export const getExamResults = async (category = null, school_id = null) => {
  try {
    let sql = 'SELECT * FROM exam_results WHERE is_published=1';
    const params = [];
    if (category) {
      sql += ' AND exam_category=?';
      params.push(category);
    }
    if (school_id && Number(school_id) > 0) {
      sql += ' AND (school_id=? OR school_id=0)';
      params.push(Number(school_id));
    }
    sql += ' ORDER BY sort ASC, id DESC';
    const rows = await q(sql, params);
    return rows && rows.length > 0 ? rows : DEFAULT_EXAM_RESULTS.filter(r => (!category || r.exam_category === category) && (!school_id || r.school_id === Number(school_id) || r.school_id === 0));
  } catch {
    return DEFAULT_EXAM_RESULTS;
  }
};

export const getAllExamResults = async () => {
  try {
    const rows = await q('SELECT * FROM exam_results ORDER BY id DESC');
    return rows && rows.length > 0 ? rows : DEFAULT_EXAM_RESULTS;
  } catch {
    return DEFAULT_EXAM_RESULTS;
  }
};

export const DEFAULT_PARENT_TESTIMONIALS = [
  {
    id: 1,
    parent_name: 'Mama Grace Wambui',
    learner_name: 'Primary & Junior School Learners',
    grade_or_division: 'Grade 5 & Grade 8 CBC',
    relationship: 'Gitombo Parent & Pillars Member',
    rating: 5,
    comment: 'Before PAAV-Gitombo Community School, providing consistent meals, textbooks, and quality education was a daily struggle for many of us in Gitombo. Today my children eat nutritious meals at school, speak confidently through Debate Club, and our family small business grew through the Pillars entrepreneurship program.',
    status: 'approved',
    created_at: '2026-06-15'
  },
  {
    id: 2,
    parent_name: 'Mzee Samuel Njuguna',
    learner_name: 'Sponsored High School Scholar',
    grade_or_division: 'PAAV Sponsorship Program',
    relationship: 'Parent / Guardian',
    rating: 5,
    comment: 'When my child excelled academically, we could not afford high school tuition or boarding fees. PAAV stepped in and paid 100% of both tuition and boarding. This school is truly a ministry of hope transforming Gitombo one family at a time.',
    status: 'approved',
    created_at: '2026-07-20'
  },
  {
    id: 3,
    parent_name: 'Esther Njeri',
    learner_name: 'Pre-Primary 2 Learner',
    grade_or_division: 'ECDE Level',
    relationship: 'Parent',
    rating: 5,
    comment: 'The love and patience of the ECDE teachers is extraordinary. My child has blossomed in reading, counting, singing, and Sunday School Bible memory verses. PAAV truly lives out its motto — More Than Academics!',
    status: 'approved',
    created_at: '2026-08-12'
  }
];

export const getParentTestimonials = async (status = 'approved') => {
  try {
    const rows = await q('SELECT * FROM parent_testimonials WHERE status=? ORDER BY id DESC', [status]);
    return rows && rows.length > 0 ? rows : (status === 'approved' ? DEFAULT_PARENT_TESTIMONIALS : []);
  } catch {
    return status === 'approved' ? DEFAULT_PARENT_TESTIMONIALS : [];
  }
};

export const getAllParentTestimonials = async () => {
  try {
    const rows = await q('SELECT * FROM parent_testimonials ORDER BY id DESC');
    return rows && rows.length > 0 ? rows : DEFAULT_PARENT_TESTIMONIALS;
  } catch {
    return DEFAULT_PARENT_TESTIMONIALS;
  }
};

export const DEFAULT_ALUMNI_STORIES = [
  {
    id: 1,
    name: '2025 – 2026 College Graduating Cohort (6 Scholars)',
    grad_year: 'Class of 2025 / 2026',
    campus_division: 'PAAV High School & College Sponsorship Program',
    current_role: '6 Newly Graduated College Professionals from Gitombo',
    university_or_company: 'Kenyan Colleges & Tertiary Institutions (Business, Engineering, Plumbing, Fashion & Community Dev.)',
    quote: 'Because PAAV covered 100% of our tuition and boarding fees through high school and college, poverty did not have the final word over our lives.',
    story: 'Between 2025 and 2026, six young men and women from Gitombo Village supported through PAAV’s Sponsorship Program successfully graduated from college. After high school, scholars enter our 4–6 month PAAV Boot Camp (mentored alongside James Macharia) and Youth With a Difference (YWAD) fellowship before advancing to tertiary institutions across Kenya.',
    image_url: '/images/campus/graduation-2026.jpg',
    video_url: 'https://www.youtube.com/watch?v=EuZuPsMAtvE',
    is_featured: 1,
    sort: 1
  },
  {
    id: 2,
    name: '25+ Sponsored Secondary & Tertiary Scholars',
    grad_year: '2010 – Present',
    campus_division: 'Mishale Initiative & Hope Gitombo Scholarships',
    current_role: 'Continuing University, College & High School Scholars (e.g. Joseph & Shadrack)',
    university_or_company: 'Partner Secondary Schools & National Colleges',
    quote: 'Through the PAAV Boot Camp and Youth With a Difference (YWAD) Bible fellowship, I now work in our school kitchen and dream of building my mother a home — every child’s story at PAAV matters.',
    story: 'Begun in 2010 with 10 children in partnership with True Impact Ministries, the Sponsorship Program has empowered over 25 students from Gitombo Village with 100% tuition and boarding scholarships — including alumni like Joseph (Hospitality & Culinary) and Shadrack (Fashion & Design intern in PAAV’s Uniforms Department mentored by Rachel and Miriam).',
    image_url: '/images/campus/founder-students.jpg',
    video_url: 'https://www.youtube.com/watch?v=QM2gufpR0g4',
    is_featured: 1,
    sort: 2
  }
];

export const getAlumniStories = async (featuredOnly = false) => {
  try {
    let sql = 'SELECT * FROM alumni_stories';
    if (featuredOnly) {
      sql += ' WHERE is_featured=1';
    }
    sql += ' ORDER BY sort ASC, id DESC';
    const rows = await q(sql);
    return rows && rows.length > 0 ? rows : DEFAULT_ALUMNI_STORIES;
  } catch {
    return DEFAULT_ALUMNI_STORIES;
  }
};

export const getAllAlumniStories = async () => {
  try {
    const rows = await q('SELECT * FROM alumni_stories ORDER BY id DESC');
    return rows && rows.length > 0 ? rows : DEFAULT_ALUMNI_STORIES;
  } catch {
    return DEFAULT_ALUMNI_STORIES;
  }
};

export const DEFAULT_LEARNER_TESTIMONIALS = [
  {
    id: 1,
    name: 'Pioneer Grade 9 Scholar',
    grade_or_class: 'Grade 9 Junior School (Imani House)',
    school_id: 2,
    school_name: 'PAAV-Gitombo Junior School',
    comment: 'Our teachers guide us through Integrated Science projects, computer research, and Thursday debates rather than just lecturing. Our biggest prayer is to welcome the first Senior School right here in Gitombo!',
    photo_url: '/images/campus/grade-9-2026.jpg',
    favorite_subject: 'Integrated Science & ICT',
    future_aspiration: 'STEM & Community Leader',
    sort: 1,
    is_published: 1
  },
  {
    id: 2,
    name: 'Music & Choir Member',
    grade_or_class: 'Upper Primary (Grade 6)',
    school_id: 3,
    school_name: 'PAAV-Gitombo Primary School',
    comment: 'Playing the descant recorder and piano in our music room, caring for rabbits in the 4K Agriculture Club, and learning Bible chapters every Sunday has given me confidence to share my gifts.',
    photo_url: '/images/campus/music-recorder.png',
    favorite_subject: 'Creative Arts, Music & CRE',
    future_aspiration: 'Educator & Worship Musician',
    sort: 2,
    is_published: 1
  },
  {
    id: 3,
    name: 'Young ECDE Explorer',
    grade_or_class: 'Pre-Primary 2 (ECDE)',
    school_id: 4,
    school_name: 'PAAV-Gitombo ECDE Centre',
    comment: 'We love storytelling, singing songs, painting, counting games, and eating warm porridge and meals together in Baraka House with our friends and caring teachers every day!',
    photo_url: '/images/campus/hero-kindergarten.jpg',
    favorite_subject: 'Storytelling & Creative Painting',
    future_aspiration: 'Doctor',
    sort: 3,
    is_published: 1
  }
];

export const getLearnerTestimonials = async (school_id = null) => {
  try {
    let sql = 'SELECT * FROM learner_testimonials WHERE is_published=1';
    const params = [];
    if (school_id && Number(school_id) > 0) {
      sql += ' AND (school_id=? OR school_id=0)';
      params.push(Number(school_id));
    }
    sql += ' ORDER BY sort ASC, id DESC';
    const rows = await q(sql, params);
    return rows && rows.length > 0 ? rows : DEFAULT_LEARNER_TESTIMONIALS.filter(l => !school_id || l.school_id === Number(school_id) || l.school_id === 0);
  } catch {
    return DEFAULT_LEARNER_TESTIMONIALS;
  }
};

export const getAllLearnerTestimonials = async () => {
  try {
    const rows = await q('SELECT * FROM learner_testimonials ORDER BY id DESC');
    return rows && rows.length > 0 ? rows : DEFAULT_LEARNER_TESTIMONIALS;
  } catch {
    return DEFAULT_LEARNER_TESTIMONIALS;
  }
};

export const DEFAULT_EVENTS = [
  {
    id: 1,
    title: 'Weekly Children’s Sunday School, Youth & Parents Bible Study',
    event_date: 'Every Sunday',
    event_time: '9:00 AM - 12:00 PM',
    category: 'Spiritual Discipleship',
    location: "PAAV-Gitombo Chapel & Classrooms, Gitombo 'B'",
    school_id: 0,
    school_name: 'All Children, Youth & Parents',
    description: 'Over 100 children gather every Sunday as teachers take turns teaching engaging chapters of the Bible, alongside weekend Bible study for youth and parents.',
    is_featured: 1,
    is_active: 1,
    sort: 1
  },
  {
    id: 2,
    title: 'Thursday Student Debate Club & Chess / Music Sessions',
    event_date: 'Every Thursday',
    event_time: '3:30 PM - 5:00 PM',
    category: 'Clubs & Leadership',
    location: 'Gitombo Campus Debate & Music Rooms',
    school_id: 0,
    school_name: 'Primary & Junior School',
    description: 'Weekly debates sharpening critical thinking, research, and public speaking, paired with choir, descant recorder, keyboard, and chess practice.',
    is_featured: 1,
    is_active: 1,
    sort: 2
  },
  {
    id: 3,
    title: 'Staff Holistic Fellowship & Bible Study',
    event_date: 'Every Wednesday',
    event_time: '4:00 PM - 5:00 PM',
    category: 'Ministry to Staff',
    location: 'PAAV-Gitombo Staff Room',
    school_id: 0,
    school_name: 'Teachers & Support Staff',
    description: 'Weekly Wednesday Scripture study strengthening biblical knowledge, unity, and spiritual vitality across all teaching and non-teaching personnel.',
    is_featured: 1,
    is_active: 1,
    sort: 3
  },
  {
    id: 4,
    title: 'Senior School Capital Campaign & Community Open Days',
    event_date: '2026 – 2027',
    event_time: 'Mon – Fri: 8:00 AM - 6:00 PM',
    category: 'Senior School Campaign',
    location: "Gitombo 'B', Kiambu County",
    school_id: 1,
    school_name: 'Senior School Initiative',
    description: 'Partner visits, donor tours, and community mobilization to build classrooms, equip laboratories, and hire staff for Gitombo’s first Senior School.',
    is_featured: 1,
    is_active: 1,
    sort: 4
  }
];

export const getEvents = async (school_id = null) => {
  try {
    let sql = 'SELECT * FROM events WHERE is_active=1';
    const params = [];
    if (school_id && Number(school_id) > 0) {
      sql += ' AND (school_id=? OR school_id=0)';
      params.push(Number(school_id));
    }
    sql += ' ORDER BY sort ASC, id DESC';
    const rows = await q(sql, params);
    return rows && rows.length > 0 ? rows : DEFAULT_EVENTS.filter(e => !school_id || e.school_id === Number(school_id) || e.school_id === 0);
  } catch {
    return DEFAULT_EVENTS;
  }
};

export const getAllEvents = async () => {
  try {
    const rows = await q('SELECT * FROM events ORDER BY id DESC');
    return rows && rows.length > 0 ? rows : DEFAULT_EVENTS;
  } catch {
    return DEFAULT_EVENTS;
  }
};

export const getAdminPanelData = async (scope = 0) => {
  await init();
  const w = scope ? ' WHERE school_id=' + Number(scope) : '';
  const client = getDb();
  const stmts = [
    { sql: `SELECT h.*, s.name sname FROM hero h LEFT JOIN schools s ON s.id=h.school_id${scope ? ' WHERE h.school_id=' + Number(scope) : ''} ORDER BY h.sort ASC, h.id DESC`, args: [] },
    { sql: `SELECT p.*, s.name sname FROM posts p LEFT JOIN schools s ON s.id=p.school_id${scope ? ' WHERE p.school_id=' + Number(scope) : ''} ORDER BY p.id DESC`, args: [] },
    { sql: `SELECT * FROM photos${w} ORDER BY id DESC`, args: [] },
    { sql: `SELECT v.*, s.name sname FROM visits v LEFT JOIN schools s ON s.id=v.school_id${scope ? ' WHERE (v.school_id=' + Number(scope) + ' OR v.school_id=0)' : ''} ORDER BY v.id DESC LIMIT 250`, args: [] },
    { sql: `SELECT e.*, s.name sname FROM enquiries e LEFT JOIN schools s ON s.id=e.school_id${scope ? ' WHERE (e.school_id=' + Number(scope) + ' OR e.school_id=0)' : ''} ORDER BY e.id DESC LIMIT 250`, args: [] },
    { sql: 'SELECT * FROM inbound_sms ORDER BY id DESC LIMIT 60', args: [] },
    { sql: 'SELECT * FROM inbound_emails ORDER BY id DESC LIMIT 60', args: [] },
    { sql: 'SELECT * FROM comm_logs ORDER BY id DESC LIMIT 60', args: [] },
    { sql: 'SELECT id, email, display_name, department, forward_to, auto_reply, can_login, role, is_active, created FROM email_accounts ORDER BY id ASC', args: [] },
    { sql: `SELECT v.*, s.name sname FROM videos v LEFT JOIN schools s ON s.id=v.school_id${scope ? ' WHERE v.school_id=' + Number(scope) : ''} ORDER BY v.id DESC`, args: [] },
    { sql: `SELECT j.*, s.name sname FROM jobs j LEFT JOIN schools s ON s.id=j.school_id${scope ? ' WHERE j.school_id=' + Number(scope) : ''} ORDER BY j.id DESC`, args: [] },
    { sql: 'SELECT a.*, j.title job_name FROM job_applications a LEFT JOIN jobs j ON j.id=a.job_id ORDER BY a.id DESC LIMIT 60', args: [] },
    { sql: `SELECT m.*, s.name sname FROM leadership_messages m LEFT JOIN schools s ON s.id=m.school_id${scope ? ' WHERE m.school_id=' + Number(scope) : ''} ORDER BY m.sort ASC, m.id DESC`, args: [] },
    { sql: 'SELECT * FROM quick_links ORDER BY sort ASC, id DESC', args: [] },
    { sql: 'SELECT id, name, email, role, school_id, school_name, phone, is_active, created_at FROM admins ORDER BY id ASC', args: [] },
    { sql: 'SELECT * FROM glance_metrics ORDER BY sort ASC, id ASC', args: [] },
    { sql: 'SELECT p.*, s.name AS sname FROM photos p LEFT JOIN schools s ON s.id=p.school_id' + (scope ? ` WHERE p.school_id=${Number(scope)} OR p.school_id=0` : '') + ' ORDER BY p.id DESC', args: [] },
    { sql: 'SELECT * FROM exam_results ORDER BY sort ASC, id DESC', args: [] },
    { sql: 'SELECT * FROM parent_testimonials ORDER BY id DESC', args: [] },
    { sql: 'SELECT * FROM alumni_stories ORDER BY sort ASC, id DESC', args: [] },
    { sql: 'SELECT * FROM learner_testimonials ORDER BY sort ASC, id DESC', args: [] },
    { sql: 'SELECT * FROM events ORDER BY sort ASC, id DESC', args: [] },
    { sql: 'SELECT * FROM photo_comments ORDER BY id DESC LIMIT 120', args: [] }
  ];

  try {
    let res;
    try {
      res = await client.batch(stmts);
    } catch (batchErr) {
      await init(true);
      res = await Promise.all(stmts.map(s => q(s.sql, s.args).then(rows => ({ rows }))));
    }
    return {
      hero: res[0]?.rows || [],
      posts: res[1]?.rows || [],
      photos: res[2]?.rows || [],
      vis: res[3]?.rows || [],
      enqs: res[4]?.rows || [],
      inboundSms: res[5]?.rows || [],
      inboundEmails: (res[6]?.rows || []).map(m => ({
        ...m,
        sender_email: sanitizeOfficialText(m.sender_email || ''),
        recipient: sanitizeOfficialText(m.recipient || ''),
        body: sanitizeOfficialText(m.body || ''),
        html: sanitizeOfficialText(m.html || '')
      })),
      commLogs: (res[7]?.rows || []).map(c => ({
        ...c,
        sender: sanitizeOfficialText(c.sender || ''),
        recipient: sanitizeOfficialText(c.recipient || ''),
        content: sanitizeOfficialText(c.content || '')
      })),
      emailAccountsList: (res[8]?.rows || []).map(a => ({
        ...a,
        email: normalizeOfficialEmail(a.email, OFFICIAL_DEFAULT_EMAIL),
        forward_to: sanitizeOfficialText(a.forward_to || ''),
        auto_reply: sanitizeOfficialText(a.auto_reply || '')
      })),
      vids: (res[9]?.rows && res[9].rows.length > 0) ? res[9].rows : DEFAULT_VIDEOS,
      jobsList: (res[10]?.rows && res[10].rows.length > 0) ? res[10].rows : DEFAULT_JOBS,
      appsList: res[11]?.rows || [],
      leadMessages: (res[12]?.rows && res[12].rows.length > 0) ? res[12].rows : DEFAULT_LEADERSHIP,
      quickLinksList: (res[13]?.rows && res[13].rows.length > 0) ? res[13].rows : DEFAULT_QUICK_LINKS,
      adminsList: (res[14]?.rows && res[14].rows.length > 0) ? res[14].rows : [
        { id: 1, name: 'Central Administrator', email: 'info@paav-gitomboschool.co.ke', role: 'Super Administrator', school_name: 'All Levels', phone: '+254 758 922 915', is_active: 1 }
      ],
      glanceMetrics: (res[15]?.rows && res[15].rows.length > 0)
        ? res[15].rows.map(r => normalizeGlanceMetricRow(r))
        : DEFAULT_GLANCE_METRICS(),
      schoolLifePhotos: (res[16]?.rows && res[16].rows.length > 0) ? res[16].rows : DEFAULT_PHOTOS,
      examResultsList: (res[17]?.rows && res[17].rows.length > 0) ? res[17].rows : DEFAULT_EXAM_RESULTS,
      parentTestimonialsList: (res[18]?.rows && res[18].rows.length > 0) ? res[18].rows : DEFAULT_PARENT_TESTIMONIALS,
      alumniList: (res[19]?.rows && res[19].rows.length > 0) ? res[19].rows : DEFAULT_ALUMNI_STORIES,
      learnersList: (res[20]?.rows && res[20].rows.length > 0) ? res[20].rows : DEFAULT_LEARNER_TESTIMONIALS,
      eventsList: (res[21]?.rows && res[21].rows.length > 0) ? res[21].rows : DEFAULT_EVENTS,
      photoCommentsList: res[22]?.rows || []
    };
  } catch (err) {
    console.warn('[getAdminPanelData batch warning]:', err?.message);
    return {
      hero: DEFAULT_HERO_SLIDES, posts: DEFAULT_POSTS, photos: DEFAULT_PHOTOS, vis: [], enqs: [], inboundSms: [],
      inboundEmails: [], commLogs: [], emailAccountsList: [],
      vids: DEFAULT_VIDEOS,
      jobsList: DEFAULT_JOBS,
      appsList: [],
      leadMessages: DEFAULT_LEADERSHIP,
      quickLinksList: DEFAULT_QUICK_LINKS,
      adminsList: [{ id: 1, name: 'Central Administrator', email: 'info@paav-gitomboschool.co.ke', role: 'Super Administrator', school_name: 'All Levels', phone: '+254 758 922 915', is_active: 1 }],
      glanceMetrics: DEFAULT_GLANCE_METRICS(),
      schoolLifePhotos: DEFAULT_PHOTOS,
      examResultsList: DEFAULT_EXAM_RESULTS,
      parentTestimonialsList: DEFAULT_PARENT_TESTIMONIALS,
      alumniList: DEFAULT_ALUMNI_STORIES,
      learnersList: DEFAULT_LEARNER_TESTIMONIALS,
      eventsList: DEFAULT_EVENTS,
      photoCommentsList: []
    };
  }
};
