'use strict';
// Functional regression coverage for the species reading and navigation layout.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(path.resolve(__dirname, '../../field-os-simulador/setas-os/node_modules/@playwright/test'));
const base = process.env.SETAS_WEBSITE_BASE_URL || 'http://127.0.0.1:4187';
// Fichas con la estructura de la spec 2026-11-29: sin índice de la ficha y con #historia como tarjeta visible.
const redesigned = new Set(['shiitake', 'melena-de-leon', 'eryngii']);
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || '/usr/bin/chromium', args: ['--no-sandbox'] });
  let checked = 0;
  try {
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      for (const slug of ['shiitake', 'melena-de-leon', 'eryngii']) {
        await page.goto(`${base}/especies/${slug}`, { waitUntil: 'networkidle' });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${slug}: horizontal overflow at ${width}`);
        // A keyboard shortcut after print moves focus to the shared reading index.
        await page.locator('#print-editorial').focus();
        await page.keyboard.press('Tab');
        const skip = await page.evaluate(() => {
          const el = document.activeElement;
          const box = el.getBoundingClientRect();
          return { href: el.getAttribute('href'), visible: box.width > 1 && box.height > 1 && box.top >= 0 && box.bottom <= innerHeight && box.left >= 0 && box.right <= innerWidth };
        });
        assert.deepEqual(skip, { href: '#secciones', visible: true }, `${slug}: first stop after print leads to section navigation and is visible on focus at ${width}`);
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => document.activeElement.matches('.editorial-toc')), true, `${slug}: skip link moves focus to section navigation`);
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), redesigned.has(slug) ? '#identidad' : '#cocina', `${slug}: section navigation comes first for keyboard users`);
        const links = page.locator('.editorial-toc a');
        for (const link of await links.all()) {
          const href = await link.getAttribute('href');
          assert.equal(await page.locator(href).count(), 1, `${slug}: unique destination for ${href}`);
          await link.click();
          const geometry = await page.evaluate((selector) => ({ target: document.querySelector(selector).getBoundingClientRect().top, toc: document.querySelector('.editorial-toc').getBoundingClientRect().bottom }), href);
          assert.ok(geometry.target >= geometry.toc - 1, `${slug}: ${href} is not covered by sticky navigation at ${width}`);
          assert.ok(geometry.target < 900, `${slug}: ${href} is visible after navigation at ${width}`);
        }
        if (redesigned.has(slug)) {
          assert.equal(await page.locator('#preguntas').count(), 1);
          await page.goto(`${base}/especies/${slug}#receta`);
          assert.ok(await page.locator('#receta .editorial-recipe-entry').isVisible());
          await page.goto(`${base}/especies/${slug}#historia`);
          assert.ok(await page.locator('#historia').isVisible(), `${slug}: #historia is a visible card`);
          assert.equal(await page.locator('#historia').evaluate(el => el.tagName), 'ARTICLE', `${slug}: #historia is not folded`);
        } else {
          await page.locator('.editorial-toc a[href="#preguntas"]').click();
          await page.waitForFunction(() => document.querySelector('.editorial-toc a[aria-current="location"]')?.hash === '#preguntas');
          await page.locator('.sheet-guide a[href="#receta"]').click();
          assert.equal(new URL(page.url()).hash, '#receta');
          assert.ok(await page.locator('#receta .editorial-recipe-entry').isVisible());
          await page.goto(`${base}/especies/${slug}#historia`);
          await page.waitForFunction(() => document.querySelector('#historia').open);
          await page.locator('#historia summary').focus();
          await page.keyboard.press('Enter');
          assert.equal(await page.locator('#historia').evaluate(el => el.open), false);
        }
        await page.evaluate(() => scrollTo(0, 2500));
        const toc = await page.locator('.editorial-toc').boundingBox();
        assert.ok(toc.y >= 0 && toc.y <= 12, `${slug}: section navigation remains available while reading`);
        // Practical summary: .quick-facts (sabor, textura, cortes). Essay: #identidad («La especie»).
        const positions = await page.evaluate(() => ({ register: document.querySelector('.quick-facts').getBoundingClientRect().top + scrollY, reading: document.querySelector('#identidad').getBoundingClientRect().top + scrollY }));
        if (width <= 650) assert.ok(positions.register < positions.reading, `${slug}: practical summary precedes essay`);
        // navigation.js: minimal-public pages collapse the primary nav at 650 px.
        if (width <= 650) {
          await page.locator('.menu-toggle').click();
          assert.equal(await page.locator('#primary-nav').isVisible(), true);
          await page.keyboard.press('Escape');
          assert.equal(await page.locator('#primary-nav').isVisible(), false);
          assert.equal(await page.locator('.menu-toggle').evaluate(el => el === document.activeElement), true);
        }
        await page.emulateMedia({ media: 'print' });
        assert.equal(await page.locator('.editorial-toc').isVisible(), false);
        assert.equal(await page.locator('#print-editorial').isVisible(), false);
        assert.equal(await page.locator('#identidad').isVisible(), true);
        await page.emulateMedia({ media: 'screen' });
        checked++;
      }
      await page.close();
    }
    const noJs = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 768, height: 900 } });
    for (const slug of ['shiitake', 'melena-de-leon', 'eryngii']) {
      await noJs.goto(`${base}/especies/${slug}`);
      assert.equal(await noJs.locator('#primary-nav').isVisible(), true);
      assert.equal(await noJs.locator('.editorial-toc').isVisible(), true);
      assert.equal(await noJs.locator('#print-editorial').isVisible(), false);
    }
    await noJs.close();
    console.log(`PASS: ${checked} species/viewport journeys; keyboard, section targets, sticky navigation, summary order, tablet menu, print and no-JS fallback`);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
