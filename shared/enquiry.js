// Shared enquiry schema and validation.
// Imported by the website (instant feedback) and by the server (authoritative check).
// Error values are codes; the website maps them to translated messages.

export const OPTIONS = {
  businessType: ['hospitality', 'education', 'healthcare', 'workplace', 'other'],
  scope: ['feature', 'multiple', 'space', 'locations', 'unsure'],
  setting: ['indoor', 'outdoor', 'both', 'unsure'],
  moods: ['playful', 'bold', 'elegant', 'warm', 'calm', 'meaningful', 'different', 'help'],
  directions: ['botanical', 'landscape', 'characters', 'abstract', 'typographic', 'cultural', 'minimal', 'surprise'],
  brandColours: ['yes', 'explore', 'unsure'],
  palettes: ['earth', 'cool', 'bright', 'soft', 'deep', 'natural'],
  timing: ['soon', '1-3', '3-6', 'later', 'flexible'],
  contactMethod: ['email', 'phone', 'whatsapp'],
};

export const LIMITS = {
  short: 120,
  medium: 300,
  long: 2000,
  colours: 4,
  maxFiles: 8,
  maxFileMB: 10,
  maxTotalMB: 40,
  minFillSeconds: 4,
};

/** Accepted uploads: MIME type -> extensions. Content is also checked by magic bytes on the server. */
export const FILE_TYPES = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/heic': ['heic'],
  'image/heif': ['heif'],
  'application/pdf': ['pdf'],
};
export const FILE_ACCEPT = Object.entries(FILE_TYPES).flatMap(([m, exts]) => [m, ...exts.map((e) => '.' + e)]).join(',');

/** Fields that are personal and must never be stored on the visitor's device. */
export const PERSONAL_FIELDS = ['name', 'email', 'phone', 'notes', 'consent'];

export function emptyAnswers() {
  return {
    businessType: '', businessTypeOther: '', businessName: '', location: '',
    scope: '', setting: '', width: '', height: '',
    moods: [], moodOther: '',
    directions: [], brandColours: '', colours: [], colourNotes: '', palettes: [],
    storyDifferent: '', storyFeel: '', storySymbol: '', storyElse: '',
    timing: '', event: '',
    name: '', email: '', phone: '', contactMethod: '', notes: '',
    consent: false,
  };
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;
const HEX_RE = /^#[0-9a-f]{6}$/i;

export function isEmail(v) { return EMAIL_RE.test(v); }
export function isPhone(v) {
  const digits = v.replace(/[\s\-().]/g, '');
  return /^\+?\d{7,15}$/.test(digits);
}

const str = (v, max) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max + 1) : '');
const pickOne = (v, list) => (typeof v === 'string' && list.includes(v) ? v : '');
const pickMany = (v, list) => (Array.isArray(v) ? [...new Set(v.filter((x) => list.includes(x)))] : []);

/**
 * Validate and normalise answers.
 * @param {Record<string, unknown>} input
 * @param {{ stage?: 'business' | 'wall' | 'contact' | 'all' }} [opts]
 * @returns {{ ok: boolean, errors: Record<string, string>, value: ReturnType<typeof emptyAnswers> }}
 */
export function validateEnquiry(input, opts = {}) {
  const stage = opts.stage || 'all';
  const e = {};
  const a = input || {};
  const v = emptyAnswers();

  v.businessType = pickOne(a.businessType, OPTIONS.businessType);
  v.businessTypeOther = str(a.businessTypeOther, LIMITS.short);
  v.businessName = str(a.businessName, LIMITS.short);
  v.location = str(a.location, LIMITS.short);
  v.scope = pickOne(a.scope, OPTIONS.scope);
  v.setting = pickOne(a.setting, OPTIONS.setting);
  v.width = str(String(a.width ?? ''), 8);
  v.height = str(String(a.height ?? ''), 8);
  v.moods = pickMany(a.moods, OPTIONS.moods);
  v.moodOther = str(a.moodOther, LIMITS.medium);
  v.directions = pickMany(a.directions, OPTIONS.directions);
  v.brandColours = pickOne(a.brandColours, OPTIONS.brandColours);
  v.colours = Array.isArray(a.colours) ? a.colours.filter((c) => typeof c === 'string' && HEX_RE.test(c)).slice(0, LIMITS.colours) : [];
  v.colourNotes = str(a.colourNotes, LIMITS.medium);
  v.palettes = pickMany(a.palettes, OPTIONS.palettes);
  for (const k of ['storyDifferent', 'storyFeel', 'storySymbol', 'storyElse']) v[k] = str(a[k], LIMITS.long);
  v.timing = pickOne(a.timing, OPTIONS.timing);
  v.event = str(a.event, LIMITS.short);
  v.name = str(a.name, LIMITS.short);
  v.email = str(a.email, 254);
  v.phone = str(a.phone, 32);
  v.contactMethod = pickOne(a.contactMethod, OPTIONS.contactMethod);
  v.notes = str(a.notes, LIMITS.long);
  v.consent = a.consent === true || a.consent === 'true';

  const check = (s) => stage === 'all' || stage === s;

  if (check('business')) {
    if (!v.businessType) e.businessType = 'businessType';
    if (v.businessType === 'other' && !v.businessTypeOther) e.businessTypeOther = 'otherType';
  }
  if (check('wall')) {
    for (const k of ['width', 'height']) {
      if (v[k] === '') continue;
      const n = Number(v[k].replace(',', '.'));
      if (!Number.isFinite(n) || n < 0.5 || n > 200) e[k] = 'size';
    }
  }
  if (check('contact')) {
    if (!v.name) e.name = 'name';
    if (!v.email && !v.phone) e.contact = 'contact';
    if (v.email && !isEmail(v.email)) e.email = 'email';
    if (v.phone && !isPhone(v.phone)) e.phone = 'phone';
    if (v.contactMethod === 'email' && !v.email && !e.contact) e.contactMethod = 'method';
    if ((v.contactMethod === 'phone' || v.contactMethod === 'whatsapp') && !v.phone && !e.contact) e.contactMethod = 'method';
  }
  if (stage === 'all') {
    if (!v.consent) e.consent = 'consent';
    const tooLong = (k, max) => { if (typeof a[k] === 'string' && a[k].trim().length > max) e[k] = 'tooLong'; };
    for (const k of ['businessName', 'location', 'businessTypeOther', 'event', 'name']) tooLong(k, LIMITS.short);
    for (const k of ['moodOther', 'colourNotes']) tooLong(k, LIMITS.medium);
    for (const k of ['storyDifferent', 'storyFeel', 'storySymbol', 'storyElse', 'notes']) tooLong(k, LIMITS.long);
  }
  for (const k of Object.keys(v)) if (typeof v[k] === 'string') v[k] = v[k].slice(0, k.startsWith('story') || k === 'notes' ? LIMITS.long : 300);

  return { ok: Object.keys(e).length === 0, errors: e, value: v };
}

/** Client-side file screening. The server repeats these checks and inspects file contents. */
export function screenFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const typeOk = Object.entries(FILE_TYPES).some(([m, exts]) => file.type === m || exts.includes(ext));
  if (!typeOk) return 'badType';
  if (file.size > LIMITS.maxFileMB * 1024 * 1024) return 'tooBig';
  return '';
}
