// Turns a validated enquiry into readable text and HTML for the studio.
// Labels are in English for the studio inbox; the visitor's language is noted.

const L = {
  businessType: 'Business type', businessTypeOther: 'Business type (other)', businessName: 'Business name', location: 'Location',
  scope: 'Scope', setting: 'Indoor / outdoor', width: 'Width (m)', height: 'Height (m)',
  moods: 'Feeling', moodOther: 'Feeling (other)',
  directions: 'Artistic direction', brandColours: 'Brand colours', colours: 'Colour picks', colourNotes: 'Colour notes', palettes: 'Palettes',
  storyDifferent: 'What makes the business different', storyFeel: 'How people should feel', storySymbol: 'Idea, value, memory or symbol', storyElse: 'Anything else imagined',
  timing: 'Timing', event: 'Opening date or event',
  name: 'Name', email: 'Email', phone: 'Phone', contactMethod: 'Preferred contact', notes: 'Notes',
};

const V = {
  hospitality: 'Restaurant or café', education: 'Nursery or school', healthcare: 'Clinic or healthcare', workplace: 'Workplace or company', other: 'Other',
  feature: 'One feature wall', multiple: 'Multiple walls', space: 'An entire space', locations: 'Multiple locations', unsure: 'Not sure yet',
  indoor: 'Indoors', outdoor: 'Outdoors', both: 'Both',
  playful: 'Playful and imaginative', bold: 'Bold and energetic', elegant: 'Elegant and sophisticated', warm: 'Warm and welcoming',
  calm: 'Calm and peaceful', meaningful: 'Meaningful and inspiring', different: 'Something completely different', help: 'Help me decide',
  botanical: 'Botanical and organic', landscape: 'Illustrative landscapes', characters: 'Playful characters and storytelling', abstract: 'Abstract and contemporary',
  typographic: 'Typographic and brand-focused', cultural: 'Architectural and cultural', minimal: 'Minimal and refined', surprise: 'Surprise me',
  yes: 'Has brand colours', explore: 'Explore the palette together',
  earth: 'Warm earth', cool: 'Cool and calm', bright: 'Bright and bold', soft: 'Soft and light', deep: 'Deep and rich', natural: 'Neutral and natural',
  soon: 'As soon as possible', '1-3': 'Within 1 to 3 months', '3-6': 'Within 3 to 6 months', later: 'Later than 6 months', flexible: 'Flexible, just exploring',
  email: 'Email', phone: 'Phone call', whatsapp: 'WhatsApp',
};

const GROUPS = [
  ['Business', ['businessType', 'businessTypeOther', 'businessName', 'location']],
  ['Wall', ['scope', 'setting', 'width', 'height']],
  ['Feeling', ['moods', 'moodOther']],
  ['Direction and colour', ['directions', 'brandColours', 'colours', 'colourNotes', 'palettes']],
  ['Story', ['storyDifferent', 'storyFeel', 'storySymbol', 'storyElse']],
  ['Timing and contact', ['timing', 'event', 'name', 'email', 'phone', 'contactMethod', 'notes']],
];

const OPTION_KEYS = new Set(['businessType', 'scope', 'setting', 'brandColours', 'timing', 'contactMethod', 'moods', 'directions', 'palettes']);

function show(key, value) {
  if (key === 'colours') return value.map((x) => x.toUpperCase()).join(', ');
  if (!OPTION_KEYS.has(key)) return String(value);
  if (Array.isArray(value)) return value.map((x) => V[x] || x).join(', ');
  if (key === 'businessType' && value === 'other') return 'Other';
  return V[value] || value;
}

export function rows(answers) {
  return GROUPS.map(([title, keys]) => [title, keys
    .filter((k) => (Array.isArray(answers[k]) ? answers[k].length : answers[k]))
    .map((k) => [L[k], show(k, answers[k])])]);
}

export function toText({ ref, lang, receivedAt, answers, files }) {
  const out = [`New MURALIZE enquiry ${ref}`, `Received: ${receivedAt}`, `Language: ${lang === 'ar' ? 'Arabic' : 'English'}`, ''];
  for (const [title, list] of rows(answers)) {
    if (!list.length) continue;
    out.push(title.toUpperCase());
    for (const [k, v] of list) out.push(`${k}: ${v}`);
    out.push('');
  }
  if (files.length) {
    out.push('FILES');
    for (const f of files) out.push(`${f.group === 'wall' ? 'Wall photo' : 'Reference'}: ${f.name} (${(f.size / 1048576).toFixed(1)} MB)`);
  }
  return out.join('\n');
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function toHtml({ ref, lang, receivedAt, answers, files }) {
  const sec = rows(answers).filter(([, l]) => l.length).map(([title, list]) => `
    <h3 style="font:600 12px/1.4 sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8E2C3A;margin:24px 0 8px">${esc(title)}</h3>
    <table style="border-collapse:collapse;width:100%;font:14px/1.5 sans-serif;color:#1C2033">
      ${list.map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#4C5166;vertical-align:top;width:38%">${esc(k)}</td><td style="padding:6px 0;white-space:pre-line">${esc(v)}</td></tr>`).join('')}
    </table>`).join('');
  const fl = files.length ? `<h3 style="font:600 12px/1.4 sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8E2C3A;margin:24px 0 8px">Files</h3>
    <ul style="font:14px/1.5 sans-serif;color:#1C2033">${files.map((f) => `<li>${esc(f.name)} (${(f.size / 1048576).toFixed(1)} MB)</li>`).join('')}</ul>` : '';
  return `<!doctype html><html><body style="margin:0;background:#F6F3EC;padding:24px">
    <div style="max-width:640px;margin:auto;background:#fff;padding:28px 32px">
      <p style="font:800 22px/1 sans-serif;color:#8E2C3A;margin:0 0 4px">MURALIZE</p>
      <p style="font:14px/1.5 sans-serif;color:#4C5166;margin:0">New enquiry <strong>${esc(ref)}</strong> · ${esc(receivedAt)} · ${lang === 'ar' ? 'Arabic' : 'English'}</p>
      ${sec}${fl}
    </div></body></html>`;
}
