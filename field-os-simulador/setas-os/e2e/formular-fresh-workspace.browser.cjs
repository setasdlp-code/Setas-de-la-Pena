'use strict';
// Formular en un espacio nuevo: especie visible, evaluación en vivo dentro de la
// revisión unificada y alta de un ingrediente desde el Catálogo con teclado.
//
// Antes vivía en e2e/setas-os.spec.cjs, que corre con la sesión de Firebase de la
// cuenta E2E compartida. Esa cuenta sincroniza su Bodega real (sdp_lotes) después
// de cargar, así que el test dependía de lo que otras corridas hubieran dejado en
// ella. Aquí no hay red: el estado lo fija el test y nada lo sobreescribe.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const { expectDesktopWorkspace } = require('./formulator-layout-contract.cjs');
const root = path.resolve(__dirname, '..');

(async () => {
  const server = http.createServer((req, res) => {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  let browser;
  try {
    browser = await chromium.launch(launchOptions());
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
    await page.addInitScript(() => {
      // sdp_seeded evita que la app siembre su Bodega de demostración.
      localStorage.setItem('sdp_seeded', '1');
      localStorage.setItem('sdp_lotes', '[]');
      localStorage.setItem('sim_preselect_spp', 'p_ostreatus_gris');
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?view=formular`);

    const species = page.locator('.form-species-context');
    const liveSummary = page.locator('.sim-live-dashboard');
    const recipe = page.locator('#bl-receta');
    const evaluation = page.locator('#recipe-live-evaluation');
    const summary = page.locator('#bl-receta-summary');
    const review = page.locator('#formulator-review');
    const command = page.locator('.form-production-command');
    const gauges = page.getByTestId('form-review-gauges');

    await expect(species).toBeVisible();
    await expect(species).toContainText('Orellana Gris');
    // Antes de agregar ingredientes la barra fija es el único hogar de "Receta
    // activa": sigue visible y muestra el estado vacío.
    await expect(liveSummary).toBeVisible();
    await expect(recipe).toBeVisible();
    await expect(recipe).toContainText('Sin ingredientes aún');
    // La evaluación en vivo vive en "Medidores y comparación del modelo", un
    // <details> cerrado por defecto dentro de la revisión unificada.
    await expect(evaluation).toBeHidden();
    await gauges.locator('summary').click();
    await expect(evaluation).toBeVisible();
    await expect(evaluation).toContainText('Evaluación en vivo');
    // El panel de score/medidores/lote solo aparece cuando hay receta.
    await expect(summary).toHaveCount(0);
    await expect(review).toContainText('Revisión y preparación');

    await expectDesktopWorkspace(page);

    // Sin inventario físico, explorar recetas exige elegir el Catálogo.
    const origin = page.getByRole('group', { name: /^Origen de ingredientes/ }).first();
    const catalogBtn = origin.getByRole('button', { name: 'Catálogo', exact: true });
    await catalogBtn.click();
    await expect(catalogBtn).toHaveAttribute('aria-pressed', 'true');
    // Activación nativa con teclado; el Gate 4 cubre el camino con puntero.
    const addIngredient = page.getByRole('button', { name: 'Agregar Paja de trigo a la receta', exact: true });
    await addIngredient.focus();
    await expect(addIngredient).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(liveSummary).toBeVisible();
    await expect(liveSummary).toContainText('Paja de trigo');
    // La edición vive en el resumen de la receta; el panel inferior no lista filas.
    await expect(recipe).toContainText('Paja de trigo');
    await expect(recipe.locator('.rec-pct-input')).toHaveValue('10');
    await expect(addIngredient).toHaveCount(0);
    await expect(summary).toBeVisible();
    await expect(summary).not.toContainText('Paja de trigo');
    await expect(command).toBeVisible();

    // Score/medidores y RecipeGauges viven juntos en la revisión unificada.
    if (!(await gauges.evaluate(el => el.open))) await gauges.locator('summary').click();
    await expect(evaluation).toBeVisible();
    await expect(page.locator('#formulator-review #recipe-live-evaluation')).toHaveCount(1);
    await expect(page.locator('#formulator-review #bl-receta-summary')).toHaveCount(1);

    const positions = await page.evaluate(() => ({
      live: getComputedStyle(document.querySelector('.sim-live-dashboard')).position,
      species: getComputedStyle(document.querySelector('.form-species-context')).position,
    }));
    assert.equal(positions.live, 'relative');
    assert.equal(positions.species, 'relative');

    assert.deepEqual(errors, []);
    console.log('formular-fresh-workspace: ok');
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
