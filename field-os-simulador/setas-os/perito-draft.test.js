'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const D = require('./perito-draft.js');
const { generateOptimizer } = require('./recipe-optimizer.js');

const freeze = value => {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
};
const R0 = [{ id: 'paja_trigo', p: 97 }, { id: 'borra_cafe', p: 3 }];
const R1 = [{ id: 'paja_trigo', p: 80 }, { id: 'borra_cafe', p: 20 }];
const R2 = [{ id: 'paja_trigo', p: 75 }, { id: 'borra_cafe', p: 20 }, { id: 'yeso', p: 5 }];
const state = (recipe, extra) => ({ recipe, usageCounts: {}, appliedIcons: {}, summary: null, ...extra });

test('recipeKey depende del contenido y del orden, no de la referencia ni del tipo de p', () => {
  assert.equal(D.recipeKey(R0), JSON.stringify([['paja_trigo', 97], ['borra_cafe', 3]]));
  assert.equal(D.recipeKey([{ id: 'paja_trigo', p: '97' }, { id: 'borra_cafe', p: 3, x: 1 }]), D.recipeKey(R0));
  assert.notEqual(D.recipeKey([...R0].reverse()), D.recipeKey(R0));
  assert.equal(D.recipeKey([{ id: 'a', p: '' }]), JSON.stringify([['a', 0]]));
  assert.equal(D.recipeKey(), '[]');
});

test('diffRecipeRows: orden de before y luego añadidas, ausente es null, ignora ruido', () => {
  const before = freeze([{ id: 'a', p: 50 }, { id: 'b', p: 30 }, { id: 'c', p: 20 }]);
  const after = freeze([{ id: 'd', p: 0 }, { id: 'c', p: 20.0000001 }, { id: 'a', p: 70 }]);
  assert.deepEqual(D.diffRecipeRows(before, after), [
    { id: 'a', before: 50, after: 70, kind: 'changed' },
    { id: 'b', before: 30, after: null, kind: 'removed' },
    { id: 'd', before: null, after: 0, kind: 'added' },
  ]);
});

test('commitEdit registra estado completo y cuenta repetidos, sin mutar entradas', () => {
  const input = freeze({
    history: [], state: state(R0, { usageCounts: { borra_cafe: 1 }, appliedIcons: { '↑N': 1 } }),
    next: R1, icons: ['↑N', '↑N'], ingredientIds: ['borra_cafe', 'yeso', 'yeso'], summary: { contextKey: 'k', steps: [1] },
  });
  const out = D.commitEdit(input);
  assert.equal(out.changed, true);
  assert.deepEqual(out.state, {
    recipe: R1, usageCounts: { borra_cafe: 2, yeso: 2 }, appliedIcons: { '↑N': 3 },
    summary: { contextKey: 'k', steps: [1] },
  });
  assert.equal(out.history.length, 1);
  assert.deepEqual(out.history[0], { state: input.state, afterKey: D.recipeKey(R1) });
  assert.notEqual(out.history[0].state, input.state);
  assert.ok(Object.isFrozen(out.history[0].state.recipe[0]));
});

test('commitEdit: la entrada no comparte objetos con el llamador', () => {
  const recipe = R0.map(r => ({ ...r }));
  const out = D.commitEdit({ history: [], state: state(recipe), next: R1 });
  recipe[0].p = 1;
  assert.equal(out.history[0].state.recipe[0].p, 97);
});

test('commitEdit sin cambio de contenido devuelve las mismas referencias', () => {
  const history = [], current = state(R0);
  const out = D.commitEdit({ history, state: current, next: R0.map(r => ({ ...r })), icons: ['x'], ingredientIds: ['y'] });
  assert.equal(out.changed, false);
  assert.equal(out.history, history);
  assert.equal(out.state, current);
});

test('dos ediciones y dos deshacer devuelven cada estado exacto', () => {
  const a = D.commitEdit({ history: [], state: state(R0), next: R1, ingredientIds: ['borra_cafe'], summary: { n: 1 } });
  const b = D.commitEdit({ history: a.history, state: a.state, next: R2, icons: ['Ca'] });
  const u1 = D.undoEdit({ history: b.history, recipe: b.state.recipe });
  assert.deepEqual(u1.state, a.state);
  const u2 = D.undoEdit({ history: u1.history, recipe: u1.state.recipe });
  assert.deepEqual(u2.state, state(R0));
  assert.deepEqual(u2.history, []);
  assert.equal(Object.isFrozen(u2.state.recipe[0]), false, 'el estado restaurado se puede editar');
  assert.equal(D.undoEdit({ history: u2.history, recipe: R0 }), null);
});

test('una edición sin registrar bloquea Deshacer y corta el historial anterior', () => {
  const a = D.commitEdit({ history: [], state: state(R0), next: R1 });
  const typed = [{ id: 'paja_trigo', p: 41 }, { id: 'borra_cafe', p: 20 }];
  assert.equal(D.canUndo(a.history, R1), true);
  assert.equal(D.canUndo(a.history, typed), false);
  assert.equal(D.canUndo([], R1), false);
  assert.equal(D.undoEdit({ history: a.history, recipe: typed }), null);
  const b = D.commitEdit({ history: a.history, state: { ...a.state, recipe: typed }, next: R2 });
  assert.equal(b.history.length, 1);
  assert.deepEqual(D.undoEdit({ history: b.history, recipe: R2 }).state.recipe, typed);
});

test('tras deshacer, las sugerencias con alternativas empatadas vuelven a ser las mismas', () => {
  const sp = {
    name: 'Orellana Gris', cn_optimal: { min: 25, max: 50, ideal: 35 }, n_optimal: { min: 0.8, max: 2.0, ideal: 1.4 },
    ph_optimal: { min: 6.0, max: 7.5 }, eb_baseline: 90, eb_optimal: 130, supplementation_max: 20, spawn_rate: 8, moisture: { ideal: 65 },
  };
  const ing = (id, extra) => ({ id, name: id, cs: ['p_ostreatus_gris'], moisture: 10, ...extra });
  const ings = [
    ing('paja_trigo', { role: 'base_carbono', c: 45, n: 0.55, cn: 82, ph: 6.5, dig: 5, cost: 450 }),
    ing('salvado_trigo', { role: 'suplemento_n', c: 43, n: 2.6, cn: 17, ph: 6.4, dig: 8, cost: 900 }),
    ing('harina_pescado', { role: 'suplemento_n', c: 40, n: 9, cn: 4, ph: 6.8, dig: 8, cost: 3200 }),
  ];
  const an = { sp, cn: 35, avgN: 0.5, avgPh: 6.8, eb: 90, cost: 450, tot: 100, suppP: 0, addP: 0, avgDig: 7, airP: 15, densaP: 0, trichoderma: false, incompat: [] };
  const recipe = [{ id: 'paja_trigo', p: 100 }];
  const stock = new Set(ings.map(g => g.id));
  const suggest = s => generateOptimizer(an, 'p_ostreatus_gris', stock, s.recipe, ings, [], null, true, s.appliedIcons, { p_ostreatus_gris: sp }, s.usageCounts).items
    .map(i => [i.icon, i.apply?.id ?? null, i.repeatedApply ?? 0]);
  const before = state(recipe);
  const first = suggest(before);
  const done = D.commitEdit({ history: [], state: before, next: [{ id: 'paja_trigo', p: 90 }, { id: 'salvado_trigo', p: 10 }], icons: ['↑N'], ingredientIds: ['salvado_trigo'] });
  assert.notDeepEqual(suggest({ ...done.state, recipe }), first, 'fixture inválido: los contadores deben cambiar la sugerencia');
  assert.deepEqual(suggest(D.undoEdit({ history: done.history, recipe: done.state.recipe }).state), first);
});

const CONTEXT = () => ({
  recipe: R0, sKey: 'p_ostreatus_gris', lockedIds: new Set(['yeso', 'borra_cafe']), optUseStock: true,
  stockKg: new Map([['yeso', 5], ['borra_cafe', 2]]), batch: { numBags: 6, kgBag: 1.5, hObj: 65 },
  inventoryLoaded: true, histStats: { n: 0, avg: null, weight: 0 }, usageCounts: { yeso: 1 }, appliedIcons: {},
  hasCompositionEstimate: false, enabledIds: ['borra_cafe', 'paja_trigo'], costById: { paja_trigo: 100, borra_cafe: 200 },
});

test('contextKey: mismos valores dan la misma cadena, sin importar el orden de claves, Set o Map', () => {
  const a = CONTEXT();
  const b = Object.fromEntries(Object.entries(CONTEXT()).reverse());
  b.lockedIds = new Set(['borra_cafe', 'yeso']);
  b.stockKg = new Map([['borra_cafe', 2], ['yeso', 5]]);
  b.costById = { borra_cafe: 200, paja_trigo: 100 };
  assert.equal(typeof D.contextKey(a), 'string');
  assert.equal(D.contextKey(freeze(a)), D.contextKey(b));
});

test('contextKey: cambia con cada valor del contexto, con la receta idéntica', () => {
  const base = D.contextKey(CONTEXT());
  const variants = {
    porcentaje: { recipe: R1 }, orden: { recipe: [...R0].reverse() }, especie: { sKey: 'shiitake' },
    bloqueo: { lockedIds: new Set(['yeso']) }, bodega: { optUseStock: false }, kilos: { stockKg: new Map([['yeso', 4], ['borra_cafe', 2]]) },
    lote: { batch: { numBags: 7, kgBag: 1.5, hObj: 65 } }, carga: { inventoryLoaded: false }, historial: { histStats: { n: 1, avg: 80, weight: 0.1 } },
    contadores: { usageCounts: { yeso: 2 } }, iconos: { appliedIcons: { '↑N': 1 } }, estimada: { hasCompositionEstimate: true },
    habilitados: { enabledIds: ['paja_trigo'] }, costo: { costById: { paja_trigo: 101, borra_cafe: 200 } },
  };
  Object.entries(variants).forEach(([name, patch]) => assert.notEqual(D.contextKey({ ...CONTEXT(), ...patch }), base, name));
});

test('contextKey: existencia ausente, cero registrado y dato nulo son contextos distintos', () => {
  const keys = [{}, { yeso: 0 }, { yeso: null }].map(stockKg => D.contextKey({ ...CONTEXT(), stockKg }));
  assert.equal(new Set(keys).size, 3);
  assert.notEqual(D.contextKey({ a: NaN }), D.contextKey({ a: null }));
});

// ── Textos de la revisión (views/perito-review.jsx no importa nada: se transforma) ──
test('el total distinto de 100 % solo menciona filas fijadas cuando las hay', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const { code } = require('esbuild').transformSync(fs.readFileSync(path.join(__dirname, 'views/perito-review.jsx'), 'utf8'), { loader: 'jsx' });
  const advice = new Function(`${code}\nreturn peritoUnbalancedAdvice;`)();
  assert.equal(advice(true), 'No se puede aplicar: liberar una fila fijada y volver a comparar.');
  assert.equal(advice(false), 'No se puede aplicar: balancear primero el borrador y volver a comparar.');
});

test('los ids repetidos se suman en el diff y no se colapsan', () => {
  const { diffRecipeRows } = require('./perito-draft.js');
  const doubled = [{ id: 'paja_trigo', p: 50 }, { id: 'paja_trigo', p: 50 }];
  assert.deepEqual(diffRecipeRows([{ id: 'paja_trigo', p: 97 }], doubled), [{ id: 'paja_trigo', before: 97, after: 100, kind: 'changed' }]);
  assert.deepEqual(diffRecipeRows(doubled, [{ id: 'paja_trigo', p: 100 }]), []);
  assert.equal(doubled.length, 2);
});
