'use strict';
// Mobile delivery budget for /home and /mundos on a high-density phone (iPhone 13, DPR 3).
// Usage: SETAS_EXPORT_DIR=<export>/public node scripts/quality/check_home_mobile_weight.cjs
// Serves the exported site, loads each page, and checks:
//  - on /mundos, hidden story prints (species-stories) are not fetched on initial load;
//  - they are fetched once the reader interacts with the species section;
//  - the hero illustration carries fetchpriority="high";
//  - images downloaded on initial load stay under the budget.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const { chromium, devices } = require(path.join(root, 'field-os-simulador/setas-os/node_modules/@playwright/test'));
const publicDir = process.env.SETAS_EXPORT_DIR;
assert.ok(publicDir, 'SETAS_EXPORT_DIR is required');
// Presupuesto de imágenes en la primera carga (iPhone 13, DPR 3).
// En la portada, Juaica (~255 KB) es casi todo; en /mundos, la lámina (~300 KB).
const BUDGET_KB = { home: 340, mundos: 400 };
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  let file = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let full = path.join(publicDir, file);
  if (!fs.existsSync(full) && fs.existsSync(full + '.html')) full += '.html';
  if (!full.startsWith(publicDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(full)] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.SETAS_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SETAS_CHROMIUM_EXECUTABLE } : {});
  try {
    const context = await browser.newContext({ ...devices['iPhone 13'] });
    const page = await context.newPage();
    const images = [];
    page.on('response', async response => {
      if (response.request().resourceType() !== 'image') return;
      const body = await response.body().catch(() => Buffer.alloc(0));
      images.push({ url: response.url(), bytes: body.length });
    });
    async function load(route) {
      images.length = 0;
      await page.goto(`${base}/${route}`, { waitUntil: 'networkidle' });
      const kb = Math.round(images.reduce((sum, i) => sum + i.bytes, 0) / 1024);
      assert.ok(kb <= BUDGET_KB[route], `/${route} initial images ${kb} KB > ${BUDGET_KB[route]} KB:\n${images.map(i => `${Math.round(i.bytes / 1024)} KB ${i.url}`).join('\n')}`);
      return kb;
    }
    const homeKb = await load('home');
    assert.equal(await page.locator('.hero-pena-land img').getAttribute('fetchpriority'), 'high', 'hero illustration needs fetchpriority="high"');

    const mundosKb = await load('mundos');

    const stories = images.filter(i => /shiitake-viento|benkei|dumee/.test(i.url));
    assert.equal(stories.length, 0, `story prints fetched on load: ${stories.map(s => s.url).join(', ')}`);

    await page.locator('.mundos').scrollIntoViewIfNeeded();
    await page.locator('.mundos [role="tab"]').first().focus();
    await page.waitForResponse(r => /shiitake-viento/.test(r.url()), { timeout: 5000 });

    console.log(`home mobile weight: ok (home ${homeKb} KB, mundos ${mundosKb} KB of images on load; story print fetched on interaction)`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; server.close(); });
