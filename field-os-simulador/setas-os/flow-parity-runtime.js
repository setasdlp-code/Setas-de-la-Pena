'use strict';
// Runtime de paridad: ejecuta el código REAL de producción de una revisión en un
// contexto `vm` aislado (sin DOM, sin React) y expone los dos flujos que alimentan
// el ranking que ve el usuario:
//
//   Flujo A · Generador / Mejor con Bodega: `runHybridRecipeSearch` de
//             simulador-app.js (el bundle que corre en el navegador) →
//             `SetasPeritoScenarios.searchScenarios`.
//   Flujo B · Perito en el Formulador: `perito-scenarios-bridge.js` (evento
//             `setas-perito-model` → compute() → searchScenarios), con el historial
//             que lee de localStorage.
//
// Principios:
//  - Cada módulo se carga DENTRO del contexto con un cargador CJS mínimo, así sus
//    `globalThis.SetasX` quedan en el contexto y dos revisiones nunca se contaminan.
//  - `runHybridRecipeSearch`, `hybridRoleCaps`, `hybridIngredientCaps` y `scoreAn`
//    se recortan del bundle de ESA revisión (como perito-regression-report.js
//    recorta SPP/INGS). Si no se encuentran, el runtime falla: nunca cae a una
//    réplica sintética de los adaptadores.
//  - Lo único simulado es la interfaz: DOM, localStorage y el adaptador nativo del
//    Formulador (que en producción devuelve la receta de pantalla = el caso).

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const MODULES_FLOW_A = [
  'scoring.js', 'historical-calibration.js', 'species-targets.js', 'substrate-catalog.js',
  'substrate-analysis.js', 'recipe-optimizer.js', 'perito-scenarios.js', 'cycle-evidence.js',
];

// ── cargador CJS mínimo dentro de un contexto ────────────────────────
const makeLoader = (ctx, dir) => {
  const cache = new Map();
  const load = (name) => {
    const file = path.resolve(dir, name.endsWith('.js') ? name : `${name}.js`);
    if (cache.has(file)) return cache.get(file).exports;
    if (!fs.existsSync(file)) throw new Error(`módulo ausente en la revisión: ${path.relative(dir, file)}`);
    const mod = { exports: {} };
    cache.set(file, mod);
    const req = (id) => {
      if (id.startsWith('.')) return load(id);
      return require(id);
    };
    const src = fs.readFileSync(file, 'utf8');
    const fn = vm.runInContext(`(function (module, exports, require, __filename, __dirname) {${src}\n})`, ctx, { filename: file });
    fn.call(ctx, mod, mod.exports, req, file, path.dirname(file));
    return mod.exports;
  };
  return load;
};

// ── simulación mínima de la interfaz ─────────────────────────────────
const makeStorage = (seed = {}) => {
  // Cadenas tal cual (p. ej. setas_workmode, que la app lee crudo); el resto, JSON.
  const store = new Map(Object.entries(seed).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
  };
};

const makeContext = (seedStorage) => {
  const listeners = new Map();
  const ctx = vm.createContext({
    console: { log() {}, warn() {}, error() {}, info() {}, debug() {} },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    queueMicrotask, Promise, Date, Math, JSON, Intl, Symbol, Map, Set, WeakMap, WeakSet,
    localStorage: makeStorage(seedStorage),
    requestAnimationFrame: () => 0,
    MutationObserver: class { observe() {} disconnect() {} },
    CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
  });
  ctx.window = ctx;
  ctx.document = {
    documentElement: {}, getElementById: () => null, querySelector: () => null,
    querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {}, setAttribute() {} }),
  };
  ctx.addEventListener = (type, fn) => { (listeners.get(type) || listeners.set(type, []).get(type)).push(fn); };
  ctx.removeEventListener = () => {};
  ctx.dispatchEvent = (ev) => { (listeners.get(ev.type) || []).forEach((fn) => fn(ev)); return true; };
  ctx.__listeners = listeners;
  return ctx;
};

// ── recorte de funciones de nivel superior del bundle ────────────────
const sliceDecl = (src, name) => {
  const start = src.indexOf(`\nconst ${name} = `);
  if (start < 0) throw new Error(`simulador-app.js: no se encontró "const ${name} =" (revisión sin esa función de producción)`);
  const m = /\n\}\)?;\n/g;
  m.lastIndex = start + 1;
  const end = m.exec(src);
  if (!end) throw new Error(`simulador-app.js: no se encontró el cierre de ${name}`);
  return src.slice(start + 1, end.index + end[0].length);
};

// Quita los `import './x.js'` (ESM de navegador): las dependencias se cargan antes.
const stripImports = (src) => src.replace(/^import\s+['"][^'"]+['"];?\s*$/gm, '');

// Carga el runtime de una revisión. `dir` = directorio setas-os (árbol o revisión).
// `seedStorage` = claves de localStorage que la interfaz tendría (historial, bodega).
const createRuntime = (dir, { seedStorage = {} } = {}) => {
  const ctx = makeContext(seedStorage);
  const load = makeLoader(ctx, dir);
  MODULES_FLOW_A.forEach((m) => load(m));
  const catalog = load('substrate-catalog.js');
  const { analyze } = load('substrate-analysis.js');
  const optimizer = load('recipe-optimizer.js');
  ctx.INGS = catalog.INGS; ctx.SPP = catalog.SPP; ctx.analyze = analyze;
  ctx.calcTreatment = optimizer.calcTreatment;
  ctx.SetasRecipeOptimizer = optimizer;
  ctx.SetasSubstrateAnalysis = ctx.SetasSubstrateAnalysis || { analyze };
  load('formulator-api.js');
  try { load('mass-balance.js'); } catch (_) { /* solo valida sumas al aplicar; no interviene en la búsqueda */ }

  // Puente de aprendizaje de producción (siempre cargado en producción): envuelve
  // searchScenarios para añadir evidencia al contexto. Se carga con su fuente real.
  const loadBridge = (file) => {
    const p = path.join(dir, file);
    if (!fs.existsSync(p)) throw new Error(`${file} ausente en la revisión`);
    ['room-cycle.js', 'telemetry-contract.js', 'batch-traceability.js'].forEach((m) => { try { load(m); } catch (_) { /* dependencia opcional del puente */ } });
    vm.runInContext(stripImports(fs.readFileSync(p, 'utf8')), ctx, { filename: p });
  };
  loadBridge('production-learning-bridge.js');

  return { ctx, dir, load, loadBridge, catalog, analyze, optimizer };
};

// ── Flujo A: runHybridRecipeSearch del bundle de producción ──────────
const loadFlowA = (rt) => {
  const bundle = path.join(rt.dir, 'simulador-app.js');
  if (!fs.existsSync(bundle)) throw new Error('simulador-app.js ausente en la revisión');
  const src = fs.readFileSync(bundle, 'utf8');
  const code = ['scoreAn', 'hybridRoleCaps', 'hybridIngredientCaps', 'runHybridRecipeSearch']
    .map((n) => sliceDecl(src, n)).join('\n');
  return vm.runInContext(`${code}\n;({ runHybridRecipeSearch })`, rt.ctx, { filename: `${bundle}#flowA` }).runHybridRecipeSearch;
};

// ── Flujo B: puente del Perito en el Formulador ──────────────────────
// Devuelve fn(caseDef) → resultado de searchScenarios tal como lo guarda el
// puente en globalThis.__setasLastScenarios.
const loadFlowB = (rt) => {
  rt.loadBridge('perito-scenarios-bridge.js');
  const { ctx } = rt;
  return async (recipe, sKey) => {
    const api = ctx.SetasFormulatorAPI;
    api.registerNativeAdapter({
      getRecipe: () => recipe.map((r) => ({ ...r })),
      applyRecipe: async () => ({ ok: false }),
      getLockedIds: () => [],
      getBatchWetKg: () => 100,
    });
    // La interfaz analiza con los objetivos resueltos por especie × sustrato
    // (SetasSpeciesTargets.applyToSpp), no con el catálogo crudo: las compuertas deben
    // medir esa misma ruta (auditoría 2026-12-09).
    const T = ctx.SetasSpeciesTargets;
    const spp = T && typeof T.applyToSpp === 'function'
      ? T.applyToSpp(rt.catalog.SPP, sKey, recipe, rt.catalog.INGS)
      : rt.catalog.SPP;
    const an = rt.analyze(recipe, sKey, rt.catalog.INGS, spp);
    const treatment = rt.optimizer.calcTreatment(an, sKey, spp);
    ctx.__setasLastScenarios = null;
    ctx.dispatchEvent({ type: 'setas-perito-model', detail: { an, recipe: recipe.map((r) => ({ id: r.id, p: Number(r.p) || 0 })), treatment } });
    await new Promise((resolve) => setImmediate(resolve)); // compute() corre en queueMicrotask
    return ctx.__setasLastScenarios;
  };
};

module.exports = { createRuntime, loadFlowA, loadFlowB, sliceDecl, stripImports, makeLoader, makeContext };
