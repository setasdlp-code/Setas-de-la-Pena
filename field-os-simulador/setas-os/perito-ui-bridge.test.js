'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const bridge = fs.readFileSync(path.join(ROOT, 'perito-ui-bridge.js'), 'utf8');
const hook = fs.readFileSync(path.join(ROOT, 'perito-scoring-hook.js'), 'utf8');
const monitor = fs.readFileSync(path.join(ROOT, 'firebase/error-monitor.js'), 'utf8');
const compiled = fs.readFileSync(path.join(ROOT, 'simulador-app.js'), 'utf8');

test('el bridge queda cargado por el runtime sin tocar el JSX', () => {
  assert.match(monitor, /import\s+["']\.\.\/perito-scoring-hook\.js["']/);
  assert.match(hook, /import\s+["']\.\/perito-ui-bridge\.js["']/);
  assert.match(hook, /ctx\.blendedEB\s*!=\s*null/);
  assert.match(hook, /setas-perito-model/);
});

test('el hook se vuelve a enganchar si el runtime .dc reemplaza SetasScoring sin sondeo continuo', () => {
  assert.match(hook, /lastApi/);
  assert.match(hook, /\[100,\s*400,\s*1200,\s*3000\]/);
  assert.match(hook, /setTimeout\(attach/);
  assert.doesNotMatch(hook, /setInterval/);
});

test('Bodega and moisture arrive from the active React snapshot, never compiled code or DOM inputs', () => {
  const jsx = fs.readFileSync(path.join(ROOT, 'simulador-app.jsx'), 'utf8');
  assert.match(jsx, /stockKgById:\{\.\.\.stockMap\}/);
  assert.match(jsx, /ingredientMoistureById:Object.fromEntries\(prodIngs/);
  assert.match(bridge, /batchWetKg: detail.batch.wetKg/);
  assert.doesNotMatch(bridge, /fetch\(|localStorage\.getItem|parseMoistureCatalog|findBatchWetKg/);
});

test('Recetario calibra EB real solo para la misma especie y pondera similitud', () => {
  assert.match(bridge, /setas_v6/);
  assert.match(bridge, /r\.sKey\s*===\s*sKey/);
  assert.match(bridge, /assessHistory/);
  assert.match(bridge, /weightedCalibration/);
  assert.match(bridge, /historyCalibration/);
});

test('la presentación elimina falsa precisión de pH, EB y contaminación', () => {
  assert.match(bridge, /medir mezcla hidratada/);
  assert.match(bridge, /inferido, no observado/);
  assert.match(bridge, /eb\.low/);
  assert.match(bridge, /eb\.high/);
  assert.match(bridge, /RIESGO INFERIDO ALTO DE CONTAMINACIÓN/);
  assert.doesNotMatch(bridge, /pH estimado[^'"\n]*toFixed/);
});

// ── Anuncio de cambios entre dos evaluaciones, por ID de comprobación ──
const { compareChecks, describeChanges } = require('./perito-ui-bridge.js');
const assessed = (...rows) => ({ checks: rows.map(([id, label, status]) => ({ id, label, status })) });

test('compareChecks separa lo resuelto, lo nuevo y cuántas quedan sin contar la posición', () => {
  const before = assessed(['composition', 'Composición', 'blocked'], ['stock', 'Bodega', 'ready'], ['process', 'Proceso disponible', 'unknown']);
  const after = assessed(['process', 'Proceso disponible', 'unknown'], ['stock', 'Bodega', 'blocked'], ['composition', 'Composición', 'ready']);
  assert.deepEqual(compareChecks(before, after), { resolved: ['Composición'], added: ['Bodega'], remaining: 2 });
  assert.equal(describeChanges(compareChecks(before, after)), 'Resuelto: Composición. Nuevo: Bodega. Quedan 2 por resolver.');
});

test('sin cambio de pendientes no hay anuncio; bloqueada y por verificar siguen pendientes', () => {
  const before = assessed(['model', 'Evaluación del modelo', 'blocked']);
  const after = assessed(['model', 'Evaluación del modelo', 'unknown']);
  assert.equal(describeChanges(compareChecks(before, before)), '');
  assert.equal(describeChanges(compareChecks(before, after)), '');
});

test('una comprobación por verificar que deja de listarse no se anuncia como resuelta', () => {
  const before = assessed(['water-excess', 'Exceso de agua', 'blocked'], ['moisture-provenance', 'Humedad de ingredientes', 'unknown']);
  assert.deepEqual(compareChecks(before, assessed()), { resolved: ['Exceso de agua'], added: [], remaining: 0 });
  assert.equal(describeChanges(compareChecks(before, assessed())), 'Resuelto: Exceso de agua. No queda nada por resolver.');
  assert.equal(describeChanges({ resolved: [], added: ['Bodega'], remaining: 1 }), 'Nuevo: Bodega. Queda 1 por resolver.');
});

// Puente real sobre un DOM mínimo: comprobaciones guionadas y temporizador manual.
function announcer() {
  const listeners = {}, frames = [], timers = new Map(), byId = {};
  let nextTimer = 0, checks = [];
  const element = () => ({ dataset: {}, style: {}, textContent: '', setAttribute() {}, querySelectorAll: () => [], querySelector: () => null, contains: () => false, remove() {} });
  byId['bl-perito'] = { querySelectorAll: () => [], insertBefore: box => { byId[box.id] = box; } };
  const context = {
    document: { documentElement: {}, body: { appendChild: el => { byId[el.id] = el; } }, getElementById: id => byId[id] || null, createElement: element, createTreeWalker: () => ({ nextNode: () => false }) },
    NodeFilter: { SHOW_TEXT: 4 }, window: { addEventListener: (name, fn) => { listeners[name] = fn; } }, MutationObserver: class { observe() {} },
    requestAnimationFrame: fn => frames.push(fn), setTimeout: fn => { timers.set(++nextTimer, fn); return nextTimer; }, clearTimeout: id => timers.delete(id),
    SetasScoring: { assessSeverity: () => ({}), scoreRecipe: () => ({ dimensions: {}, uncertainty: {} }) },
    SetasPeritoReadiness: { assessReadiness: () => ({ status: 'verify', checks: checks.map(([id, status]) => ({ id, label: id, status, action: 'a', actionLabel: 'a', detail: '' })) }) },
  };
  require('node:vm').runInNewContext(bridge, context);
  return (...rows) => {
    checks = rows;
    listeners['setas-perito-input']({ detail: { an: {}, recipe: [{}], species: { key: 'x' } } });
    while (frames.length) frames.shift()();
    [...timers].forEach(([id, fn]) => { timers.delete(id); fn(); });
    return byId['perito-model-live'].textContent;
  };
}

test('un cambio silencioso actualiza la base: lo bloqueado que luego desaparece se anuncia resuelto', () => {
  const render = announcer();
  assert.equal(render(['water', 'unknown']), '');
  assert.equal(render(['water', 'blocked']), '');
  assert.equal(render(), 'Resuelto: water. No queda nada por resolver.');
});
