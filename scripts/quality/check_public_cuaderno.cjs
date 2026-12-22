'use strict';
// Comprobaciones de /cuaderno (UX-4), de la navegación principal (N-1) y de los
// enlaces a /restaurantes (UX-2). Sirve igual sobre la fuente y sobre la exportación:
//   python3 scripts/serve_public_website.py --source --port 4187 --directory .
//   node scripts/quality/check_public_cuaderno.cjs
// Para la exportación: SETAS_WEBSITE_BASE_URL=http://127.0.0.1:4188/
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, 'field-os-simulador/setas-os/node_modules/@playwright/test'));
const base = (process.env.SETAS_WEBSITE_BASE_URL || 'http://127.0.0.1:4187/').replace(/\/?$/, '/');
const checks = [];
const browserErrors = [];
const pass = (area, name) => checks.push({ area, case: name });

const CHAPTERS = ['punto-de-partida', 'cepa', 'sustrato', 'esterilizar', 'incubar', 'fructificar', 'cosechar', 'medir', 'laboratorio', 'fallos', 'shiitake', 'melena-de-leon', 'eryngii', 'altitud'];
const PAGES_WITH_NAV = ['home', 'setas', 'cocina', 'tecnicas', 'cultivo', 'restaurantes', 'mundo-micelar', 'mundos', 'cuaderno', 'shiitake', 'recetas', 'recetas-eryngii', 'recetas-melena', 'recetas-encurtidos', 'despensa', 'especies/shiitake', 'especies/melena-de-leon', 'especies/eryngii'];

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || (fs.existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined), headless: true, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    context.on('page', p => {
      p.on('pageerror', e => browserErrors.push(e.message));
      p.on('response', r => { if (r.status() >= 400) browserErrors.push(`${r.status()} ${r.url()}`); });
    });
    const page = await context.newPage();
    const visit = async (route) => {
      const response = await page.goto(base + route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      return response;
    };

    // 1. La ruta responde, con un solo h1.
    const response = await visit('cuaderno');
    assert.equal(response.status(), 200, '/cuaderno responde');
    assert.equal(await page.locator('h1').count(), 1, 'un solo h1');
    assert.match(await page.title(), /^El cuaderno · Setas de la Peña/);
    pass('cuaderno', 'responde-con-un-h1');

    // 2. Catorce capítulos, cada uno con su ancla, número y estado en palabra.
    for (const [i, id] of CHAPTERS.entries()) {
      const chapter = page.locator(`section.chapter#${id}`);
      assert.equal(await chapter.count(), 1, `capítulo ${i + 1} #${id}`);
      assert.match(await chapter.locator('h2').first().innerText(), new RegExp(`^${i + 1}\\b`), `número del capítulo ${i + 1}`);
      assert.match(await chapter.locator('.chapter-status').innerText(), /(Abierto|En espera)/i, `estado del capítulo ${i + 1} en palabra`);
      assert.match(await chapter.locator('.chapter-status').innerText(), /Revisado el 3 de diciembre de 2026/);
    }
    assert.equal(await page.locator('section.chapter').count(), 14);
    for (const id of ['cambios', 'fuentes']) assert.equal(await page.locator(`#${id}`).count(), 1, `#${id}`);
    pass('cuaderno', '14-capitulos-con-anclas-y-estado');

    // 3. Índice: un enlace por capítulo, más cambios y fuentes; todos resuelven.
    const toc = await page.locator('#indice a').evaluateAll(n => n.map(a => a.getAttribute('href')));
    assert.deepEqual(toc, [...CHAPTERS.map(id => `#${id}`), '#cambios', '#fuentes']);
    pass('cuaderno', 'indice-navegable');

    // 4. Fuentes: cada [n] apunta a una fuente existente, sin números repetidos ni huecos.
    const sourceIds = await page.locator('#fuentes ol > li').evaluateAll(n => n.map(li => li.id));
    assert.deepEqual(sourceIds, Array.from({ length: 28 }, (_, i) => `fuente-${i + 1}`), 'fuentes 1 a 28 únicas y en orden');
    const refs = await page.locator('a[href^="#fuente-"]').evaluateAll(n => n.map(a => a.getAttribute('href').slice(1)));
    assert.ok(refs.length >= 28);
    for (const ref of new Set(refs)) assert.ok(sourceIds.includes(ref), `${ref} resuelve`);
    assert.equal(await page.locator('a[href^="#fuente-"]').evaluateAll(n => n.filter(a => a.parentElement?.tagName !== 'SUP').length), 0, 'las referencias van en <sup>');
    // Toda fuente se cita en el cuerpo al menos una vez.
    for (const id of sourceIds) assert.ok(refs.includes(id), `${id} se cita en el texto`);
    pass('cuaderno', 'fuentes-resuelven');

    // 5. Todos los href internos resuelven (página y ancla).
    const hrefs = await page.locator('main a[href]').evaluateAll(n => n.map(a => a.getAttribute('href')));
    const internal = [...new Set(hrefs.filter(h => h.startsWith('/') || h.startsWith('#')))];
    for (const href of internal) {
      const [pathname, hash] = href.startsWith('#') ? ['/cuaderno', href.slice(1)] : href.split('#');
      if (!hash) continue;
      const res = await context.request.get(base + pathname.replace(/^\//, ''));
      assert.equal(res.status(), 200, href);
      assert.ok((await res.text()).includes(`id="${hash}"`), `ancla ${href}`);
    }
    pass('cuaderno', 'enlaces-internos-resuelven');

    // 6. Palabras prohibidas y tuteo en el texto de la página.
    const text = await page.locator('main').innerText();
    assert.doesNotMatch(text, /premium|gourmet|cosechad|\btu\b|\btus\b|\bpuedes\b|\bquieres\b/i);
    pass('cuaderno', 'sin-palabras-prohibidas');

    // 7. Imágenes: solo las publicadas, sin marcadores vacíos; ninguna rota.
    await page.evaluate(() => Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })));
    const images = await page.locator('main img').evaluateAll(n => n.map(i => ({ src: i.getAttribute('src'), alt: i.alt, ok: i.complete && i.naturalWidth > 0 })));
    for (const img of images) { assert.ok(img.ok, `imagen rota ${img.src}`); assert.ok(img.alt.length > 10, `alt de ${img.src}`); }
    assert.equal(await page.locator('main figure:not(:has(img))').count(), 0, 'sin marcadores de posición');
    pass('cuaderno', 'imagenes-publicadas');

    // 8. Sin desbordamiento a 320, 390, 768 y 1440; objetivos táctiles del índice.
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await visit('cuaderno');
      const m = await page.evaluate(() => ({ w: innerWidth, c: document.documentElement.scrollWidth }));
      assert.ok(m.c <= width, `desborda a ${width}: ${m.c}`);
      const small = await page.locator('#indice a:visible').evaluateAll(n => n.filter(a => a.getBoundingClientRect().height < 44).map(a => a.textContent));
      assert.deepEqual(small, [], `objetivos < 44 px a ${width}`);
    }
    pass('cuaderno', 'sin-desbordamiento-320-390-768-1440');

    // 9. Sin JavaScript todo el texto se lee.
    {
      const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
      const p = await noJs.newPage();
      await p.goto(base + 'cuaderno', { waitUntil: 'load' });
      assert.equal(await p.locator('section.chapter:visible').count(), 14);
      assert.equal(await p.locator('#primary-nav').isVisible(), true);
      await noJs.close();
      pass('cuaderno', 'sin-js');
    }

    // 10. «Cuaderno» es el quinto elemento de la navegación en todas las páginas con navegación.
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const route of PAGES_WITH_NAV) {
      await visit(route);
      const links = await page.locator('#primary-nav a').evaluateAll(n => n.map(a => [a.textContent, a.getAttribute('href')]));
      assert.deepEqual(links, [['Las setas', '/setas'], ['Recetas', '/cocina'], ['Técnicas', '/tecnicas'], ['Cultivo', '/cultivo'], ['Cuaderno', '/cuaderno']], `navegación en ${route}`);
    }
    await visit('cuaderno');
    assert.equal(await page.locator('#primary-nav a[aria-current="page"]').textContent(), 'Cuaderno');
    pass('navegacion', 'cuaderno-quinto-elemento');

    // 11. /restaurantes se enlaza desde la portada y /setas, y no desde la navegación.
    for (const route of ['home', 'setas']) {
      await visit(route);
      const link = page.locator('main a[href="/restaurantes"]');
      assert.equal(await link.count(), 1, `enlace a /restaurantes en ${route}`);
      assert.match(await link.innerText(), /→\s*$/, 'flecha interna →');
      assert.ok((await link.boundingBox()).height >= 44, 'objetivo táctil');
      assert.equal(await page.locator('#primary-nav a[href="/restaurantes"]').count(), 0);
    }
    await visit('home');
    assert.equal(await page.locator('main a[href="/cuaderno"]').count(), 1, 'portada enlaza al cuaderno');
    pass('navegacion', 'restaurantes-desde-portada-y-setas');

    assert.deepEqual(browserErrors, []);
    console.log(JSON.stringify({ checks: checks.length, browserErrors: browserErrors.length, cases: checks.map(c => c.case) }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
