'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const P = require('./flow-parity-report.js');
const cases = require('./flow-parity-cases.js');
const runtime = require('./flow-parity-runtime.js');

const TODAY = '2026-12-09';
const run1 = (flow) => (r) => r.flow === flow && r.inventory === 'catalogo' && r.history === 'vacio';

// ── contrato de casos ────────────────────────────────────────────────
test('los casos cubren ambos lados del umbral de 25 % de eryngii y las 4 combinaciones de inventario/historial del núcleo', () => {
  const ids = cases.CASES.map((c) => c.id);
  ['eryngii-s20', 'eryngii-s25', 'eryngii-s25.1', 'eryngii-s26', 'eryngii-s40', 'eryngii-s55', 'gris-80-20', 'shiitake-80-20'].forEach((id) => assert.ok(ids.includes(id), id));
  const core = cases.planRuns().filter((r) => r.caseId === 'gris-80-20');
  const combos = new Set(core.map((r) => `${r.flow}|${r.inventory}|${r.history}`));
  assert.equal(combos.size, 2 * 2 * 2);
  const nonCore = cases.planRuns().filter((r) => r.caseId === 'gris-pino');
  assert.ok(nonCore.every((r) => r.history === 'vacio'));
});

test('la suplementación efectiva de las recetas de eryngii es la declarada', () => {
  [20, 25, 25.1, 26, 40, 55].forEach((s) => {
    const c = cases.CASES.find((x) => x.id === `eryngii-s${s}`);
    const total = c.recipe.reduce((a, r) => a + r.p, 0);
    assert.ok(Math.abs(total - 100) < 1e-9, `${c.id} suma ${total}`);
    assert.equal(c.recipe.find((r) => r.id === 'salvado_trigo').p, s);
  });
});

test('seedFor: bodega siembra lotes activos; catálogo fija el modo; el historial simulado trae n ≥ 20 de la misma especie', () => {
  const c = cases.CASES.find((x) => x.id === 'gris-80-20');
  const cat = cases.seedFor(c, 'catalogo', 'vacio', TODAY);
  assert.equal(cat.setas_workmode, 'catalogo');
  assert.equal(cat.setas_v6, undefined);
  const bod = cases.seedFor(c, 'bodega', 'simulado', TODAY);
  assert.ok(bod.sdp_lotes.length >= 2 && bod.sdp_lotes.every((l) => l.activo && l.cantidadKgDisponible > 0));
  assert.ok(bod.setas_v6.length >= 20 && bod.setas_v6.every((t) => t.sKey === c.sKey && t.outcome.verified && t.fecha === TODAY));
});

// ── diff puro ────────────────────────────────────────────────────────
const sc = (recipe, score, treatment = 'autoclave') => ({ recipe, type: 'x', score, status: 'good', treatment, breakdown: { a: 1 } });
const sum = (ranked, extra = {}) => ({ limits: { ranked: ranked.length }, baseline: sc('b:1', 70), best: ranked[0], recommended: [ranked[0]], ranked, rejection: ['maxSupp=3'], baselineFailures: [], ...extra });

test('diffRuns: paridad exacta → sin deriva', () => {
  const r = { k: sum([sc('a:1', 90), sc('b:2', 80)]) };
  assert.deepEqual(P.diffRuns(r, JSON.parse(JSON.stringify(r))), { runs: 1, drifted: 0, diffs: [] });
});

test('diffRuns: detecta cambio de ORDEN de los Escenarios', () => {
  const base = { k: sum([sc('a:1', 90), sc('b:2', 80)]) };
  const cur = { k: sum([sc('b:2', 80), sc('a:1', 90)]) };
  const d = P.diffRuns(cur, base);
  assert.equal(d.drifted, 1);
  assert.ok(d.diffs[0].changes.some((c) => c.path === 'ranked.0.recipe' && c.before === 'a:1' && c.after === 'b:2'));
});

test('diffRuns: detecta cambio de DESCARTES, de RECOMENDACIÓN y de TRATAMIENTO', () => {
  const ranked = [sc('a:1', 90), sc('b:2', 80)];
  const base = { k: sum(ranked) };
  const rej = P.diffRuns({ k: sum(ranked, { rejection: ['maxSupp=4'] }) }, base);
  assert.ok(rej.diffs[0].changes.some((c) => c.path === 'rejection.0'));
  const rec = P.diffRuns({ k: sum(ranked, { recommended: [ranked[1]] }) }, base);
  assert.ok(rec.diffs[0].changes.some((c) => c.path === 'recommended.0.recipe'));
  const tr = P.diffRuns({ k: sum([sc('a:1', 90, 'thermal'), ranked[1]]) }, base);
  assert.ok(tr.diffs[0].changes.some((c) => /treatment$/.test(c.path) && c.before === 'autoclave' && c.after === 'thermal'));
});

test('diffRuns: detecta cambio del límite de Escenarios elegido y corridas nuevas o ausentes', () => {
  const base = { k: sum([sc('a:1', 90), sc('b:2', 80)]) };
  const cur = { k: sum([sc('a:1', 90)]), z: sum([sc('c:1', 1)]) };
  const d = P.diffRuns(cur, base);
  assert.equal(d.drifted, 2);
  assert.ok(d.diffs.find((x) => x.key === 'k').changes.some((c) => c.path === 'limits.ranked'));
  assert.ok(d.diffs.find((x) => x.key === 'z').changes[0].after === 'nueva');
});

test('recipeSig es independiente del orden de los insumos', () => {
  assert.equal(P.recipeSig([{ id: 'b', p: 20 }, { id: 'a', p: 80 }]), P.recipeSig([{ id: 'a', p: 80 }, { id: 'b', p: 20 }]));
});

// ── runtime sobre código real ────────────────────────────────────────
test('sliceDecl falla si la revisión no trae la función de producción (nunca cae a una réplica)', () => {
  assert.throws(() => runtime.sliceDecl('const otra = 1;\n', 'runHybridRecipeSearch'), /no se encontró/);
});

test('el Flujo A y el Flujo B devuelven Escenarios reales y son deterministas (misma revisión, dos corridas)', async () => {
  const only = ['gris-80-20'];
  const a = await P.runRevision(__dirname, { quick: true, only, today: TODAY, runFilter: run1('A') });
  const a2 = await P.runRevision(__dirname, { quick: true, only, today: TODAY, runFilter: run1('A') });
  const b = await P.runRevision(__dirname, { quick: true, only, today: TODAY, runFilter: run1('B') });
  const ka = 'gris-80-20|A|catalogo|vacio';
  const kb = 'gris-80-20|B|catalogo|vacio';
  assert.equal(a[ka].limits.ranked, 12);
  assert.ok(a[ka].recommended.length > 0 && a[ka].best.treatment);
  assert.equal(b[kb].limits.ranked, 12);
  assert.equal(P.diffRuns(a, a2).drifted, 0, 'la misma revisión debe dar paridad exacta consigo misma');
});

test('sensibilidad: cambiar supplementation_max de eryngii en una copia mueve el ranking de la ruta real', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'flow-parity-'));
  try {
    fs.cpSync(__dirname, tmp, { recursive: true, filter: (src) => !/node_modules|[\\/]\.git|test-results|[\\/]e2e/.test(src) });
    const catFile = path.join(tmp, 'substrate-catalog.js');
    const src = fs.readFileSync(catFile, 'utf8');
    const mod = src.replace(/(p_eryngii:\{[^\n]*?supplementation_max:)25/, '$155');
    assert.notEqual(mod, src, 'el parche de la copia no aplicó');
    fs.writeFileSync(catFile, mod);
    const only = ['eryngii-s26'];
    const cur = await P.runRevision(tmp, { quick: true, only, today: TODAY, runFilter: run1('A') });
    const base = await P.runRevision(__dirname, { quick: true, only, today: TODAY, runFilter: run1('A') });
    const d = P.diffRuns(cur, base);
    assert.equal(d.drifted, 1, 'la deriva debe verse en la ruta de producción');
    assert.ok(d.diffs[0].changes.length > 0);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
