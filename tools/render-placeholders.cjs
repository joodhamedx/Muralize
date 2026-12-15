// Generates the labelled placeholder images in assets/img/process and assets/img/cards.
// Replace any of them with your own photo of the same file name.
// Usage: node tools/render-placeholders.cjs   (needs Playwright + Chromium)
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const MOODS = {
  'mood-warm-earthy': ['#B5573A', '#C89B4A', '#8A5A3F', '#E4CFAE', '#6E5A47'],
  'mood-calm-soft': ['#A8BCC0', '#DCE3DF', '#C9D3C4', '#E6D5B8', '#8DA3A6'],
  'mood-bold-bright': ['#D2452B', '#E8B230', '#2D6A9F', '#2E8B57', '#1F1F1F'],
  'mood-dark-moody': ['#1F2A30', '#3B2F2F', '#4E5B3A', '#6B3E2E', '#2B2B2B'],
  'mood-fresh-natural': ['#6F8A6B', '#A9C79B', '#E9E4D0', '#8FB3A6', '#C9B98F'],
  'mood-black-white': ['#1F1F1F', '#FFFFFF', '#8C8C8C', '#D9D9D9', '#4A4A4A'],
  'mood-match-brand': null,
};
const CARDS = [
  'element-logo', 'element-scene', 'element-pattern', 'element-words', 'element-abstract', 'element-landmark', 'element-not-sure',
  'style-illustration', 'style-realism', 'style-line-art', 'style-geometric', 'style-abstract', 'style-botanical',
  'style-typography', 'style-vintage', 'style-street', 'style-not-sure',
];
const PROCESS = ['process-sketching', 'process-swatches', 'process-tools'];

function pageScript(jobs) {
  const out = {};
  const PL = '#F4F1EC', INK = '#1F1F1F', STONE = '#B8AFA3';
  function base(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = PL; x.fillRect(0, 0, w, h);
    x.strokeStyle = STONE; x.lineWidth = 2; x.setLineDash([10, 8]);
    x.strokeRect(18, 18, w - 36, h - 36); x.setLineDash([]);
    return [c, x];
  }
  function label(x, w, h, name) {
    x.fillStyle = '#8C8377'; x.textAlign = 'center';
    x.font = `500 ${Math.round(h * 0.045)}px sans-serif`;
    x.fillText('PLACEHOLDER', w / 2, h - h * 0.16);
    x.font = `${Math.round(h * 0.05)}px monospace`;
    x.fillStyle = INK; x.fillText(name + '.jpg', w / 2, h - h * 0.09);
  }
  for (const job of jobs) {
    const w = job.w, h = job.h; const [c, x] = base(w, h);
    x.strokeStyle = STONE; x.lineWidth = 3; x.lineCap = 'round';
    if (job.colors) {
      const sw = (w - 160) / job.colors.length;
      job.colors.forEach((col, i) => { x.fillStyle = col; x.fillRect(80 + i * sw, h * 0.18, sw - 10, h * 0.46); });
    } else if (job.name === 'mood-match-brand') {
      for (let i = 0; i < 4; i++) { x.setLineDash([8, 6]); x.strokeRect(80 + i * ((w - 160) / 4), h * 0.18, (w - 160) / 4 - 12, h * 0.46); }
      x.setLineDash([]);
    } else if (job.name === 'process-sketching') {
      x.fillStyle = '#FBF9F5'; x.fillRect(w * 0.2, h * 0.14, w * 0.6, h * 0.52);
      x.strokeRect(w * 0.2, h * 0.14, w * 0.6, h * 0.52);
      for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w * 0.26, h * (0.24 + i * 0.08)); x.bezierCurveTo(w * 0.4, h * (0.18 + i * 0.08), w * 0.55, h * (0.32 + i * 0.07), w * 0.74, h * (0.22 + i * 0.08)); x.stroke(); }
    } else if (job.name === 'process-swatches') {
      ['#F4F1EC', '#B8AFA3', '#C2643F', '#1F1F1F', '#8C8377', '#E6DED2'].forEach((col, i) => {
        x.fillStyle = col; x.fillRect(w * (0.14 + i * 0.12), h * 0.2, w * 0.1, h * 0.4);
        x.strokeRect(w * (0.14 + i * 0.12), h * 0.2, w * 0.1, h * 0.4);
      });
    } else if (job.name === 'process-tools') {
      x.beginPath(); x.moveTo(w * 0.2, h * 0.6); x.lineTo(w * 0.8, h * 0.2); x.stroke();
      x.strokeRect(w * 0.25, h * 0.25, w * 0.18, h * 0.3);
      x.beginPath(); x.arc(w * 0.66, h * 0.46, h * 0.12, 0, 7); x.stroke();
    } else {
      // neutral glyph for element and style cards
      x.beginPath(); x.arc(w / 2, h * 0.4, h * 0.14, 0, 7); x.stroke();
      x.beginPath(); x.moveTo(w * 0.3, h * 0.62); x.lineTo(w * 0.7, h * 0.62); x.stroke();
    }
    label(x, w, h, job.name);
    out[job.dir + '/' + job.name + '.jpg'] = c.toDataURL('image/jpeg', 0.85);
  }
  return out;
}

(async () => {
  const root = path.join(__dirname, '..', 'assets', 'img');
  const jobs = [
    ...PROCESS.map(name => ({ dir: 'process', name, w: 1600, h: 1000 })),
    ...Object.entries(MOODS).map(([name, colors]) => ({ dir: 'cards', name, colors, w: 600, h: 450 })),
    ...CARDS.map(name => ({ dir: 'cards', name, w: 600, h: 450 })),
  ];
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const images = await page.evaluate(`(${pageScript.toString()})(${JSON.stringify(jobs)})`);
  for (const [rel, url] of Object.entries(images)) {
    const file = path.join(root, rel);
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('wrote', Object.keys(images).length, 'images');
  await browser.close();
})();
