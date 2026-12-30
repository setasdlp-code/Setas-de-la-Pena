'use strict';
// Barrido de sala con bolsas de dos lotes, etiqueta de un lote ajeno,
// observación de riesgo sincronizada, y oleada propuesta en la báscula.
// Run: node e2e/barrido-bascula.browser.cjs
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { chromium, expect } = require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const root = path.resolve(__dirname, '..');

(async () => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = path.resolve(root, `.${pathname}`);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
    let body = fs.readFileSync(file);
    if (pathname === '/__harness.html') body = body.toString().replace('<script src="simulador-app.js">', '<script src="batch-sheet.js"></script><script src="field-qr-events.js"></script><script src="simulador-app.js">');
    res.setHeader('Content-Type', file.endsWith('.js') ? 'application/javascript' : file.endsWith('.css') ? 'text/css' : file.endsWith('.html') ? 'text/html' : 'application/octet-stream');
    res.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch(launchOptions());
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      if (localStorage.getItem('sdp_seeded')) return;
      localStorage.setItem('sdp_seeded', '1');
      localStorage.setItem('sdp_lotes', '[]');
      const lote = (id, estado) => ({ id, codigo: `SDP-${id}`, especie: 'Orellana Gris', estado, numBolsas: 3, fechaInoculacion: '2026-09-10', operador: 'fixture', lifecycleEvents: [] });
      localStorage.setItem('sdp_bit_lotes', JSON.stringify([lote('AA', 'incubacion'), lote('BB', 'fructificacion'), lote('ZZ', 'completado')]));
      localStorage.setItem('sdp_bit_bolsas', JSON.stringify(['AA', 'BB'].flatMap(l => [1, 2, 3].map(num => ({ id: `${l}-${num}`, codigo: `SDP-${l}-B0${num}`, num, loteId: l, estado: num === 3 ? 'descartada' : 'sana', colonizacion: 50 })))));
      localStorage.setItem('sdp_bit_cosechas', JSON.stringify([{ id: 'C1', loteId: 'BB', bolsaId: '', flush: 2, fecha: '2026-12-01', pesoFresco: 500 }]));
    });
    const leer = (k) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || '[]'), k);
    await page.goto(`http://127.0.0.1:${server.address().port}/__harness.html?crate=CAN-01`);
    const sheet = page.getByRole('dialog', { name: 'Captura rápida de campo' });
    const flush = (n) => sheet.getByRole('button', { name: `F${n}`, exact: true });
    await expect(sheet).toBeVisible();

    // Báscula: la oleada sale de las cosechas del lote elegido.
    await expect(flush(1)).toHaveAttribute('aria-pressed', 'true');
    await sheet.getByRole('button', { name: 'Cancelar', exact: true }).click();
    const codigo = sheet.getByTestId('scan-manual-code').getByRole('textbox');
    const escanear = async (c) => { await codigo.fill(c); await codigo.press('Enter'); };
    await escanear('SDP-BB');
    await escanear('CAN-01');
    await expect(flush(2)).toHaveAttribute('aria-pressed', 'true');
    await sheet.getByRole('button', { name: 'Cancelar', exact: true }).click();
    // Un lote cerrado no recibe cosechas.
    await escanear('SDP-ZZ');
    await escanear('CAN-01');
    await sheet.getByPlaceholder('Ej: 1450').fill('900');
    await sheet.getByRole('button', { name: /Guardar Canastilla/ }).click();
    await expect(sheet).toContainText('El lote SDP-ZZ está cerrado');
    assert.equal((await leer('sdp_bit_cosechas')).length, 1);
    await sheet.getByRole('button', { name: 'Cancelar', exact: true }).click();

    // Barrido: una etiqueta de otro lote no marca la bolsa del lote elegido.
    await sheet.getByRole('button', { name: /Barrido Sala/ }).click();
    await escanear('SDP-AA-B01');
    await escanear('SDP-OTRO-B02');
    await expect(sheet).toContainText('Hilera Actual: 1 bolsa');
    await escanear('SDP-BB-B01');
    await escanear('SDP-BB-B03');
    await expect(sheet).toContainText('Hilera Actual: 3 bolsas');
    await sheet.getByRole('button', { name: '75%', exact: true }).click();
    await expect(sheet.getByTestId('sweep-status')).toHaveText('Barrido aplicado: 2 bolsas al 75%. Sin cambios: 1 descartada.');
    const notas = async () => Object.fromEntries((await leer('sdp_bit_lotes')).map((l) => [l.id, l.lifecycleEvents.map((e) => e.payload.nota)]));
    assert.deepEqual(await notas(), { AA: ['Barrido de sala: 1 bolsa al 75%.'], BB: ['Barrido de sala: 1 bolsa al 75%.'], ZZ: [] });
    assert.deepEqual((await leer('sdp_bit_bolsas')).map((b) => b.colonizacion), [75, 50, 50, 75, 50, 50]);

    // El riesgo queda en la actividad y en la cola de sincronización.
    await escanear('SDP-AA-B02');
    await sheet.getByRole('button', { name: /Registrar Observación de Riesgo/ }).click();
    await sheet.getByLabel('Detalle de la observación').fill('Borde seco');
    await sheet.getByRole('button', { name: 'Registrar Riesgo', exact: true }).click();
    await expect(sheet.getByTestId('sweep-status')).toHaveText('Observación de riesgo registrada en 1 bolsa.');
    assert.equal((await notas()).AA[1], 'Observación de riesgo en 1 bolsa: Micelio débil o lento. Borde seco');
    const cola = await page.evaluate(() => Object.values(localStorage).filter((v) => v.includes('actualizarBolsa')).join(''));
    assert.match(cola, /riskNota/);
    assert.deepEqual(errors, []);
    console.log('PASS: barrido por lote, etiqueta ajena, riesgo sincronizado y oleada de la canastilla.');
  } finally { await browser?.close(); await new Promise((resolve) => server.close(resolve)); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
