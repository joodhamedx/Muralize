// Regenerates the placeholder images in assets/img.
// Usage: node tools/render-placeholders.cjs   (needs Playwright + Chromium)
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

(async () => {
  const outDir = path.join(__dirname, '..', 'assets', 'img');
  await fs.mkdir(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.addScriptTag({ content: await fs.readFile(path.join(__dirname, 'placeholders.js'), 'utf8') });
  const images = await page.evaluate(() => window.renderAll());
  for (const [name, url] of Object.entries(images)) {
    await fs.writeFile(path.join(outDir, name), Buffer.from(url.split(',')[1], 'base64'));
    console.log('wrote', name);
  }
  await browser.close();
})();
