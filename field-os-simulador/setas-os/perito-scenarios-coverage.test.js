'use strict';
// ── perito-scenarios-coverage.test.js ────────────────────────────────────
//
// Cobertura del espacio de recetas en el recorte previo a evaluate():
// cuántas bases y cuántos suplementos distintos sobreviven al cupo de
// structuralSeedCap, y con qué reparto.
//
// Diseño: docs/superpowers/specs/2026-12-28-formulacion-cobertura-design.md
//
// Convención de conteo: por **id presente en la receta**, igual que
// perito-scenarios-diversity.test.js. Contando solo el insumo dominante las
// cifras son otras (los suplementos del cupo de hoy serían 6, no 7), así que
// cada assert declara la convención en su mensaje.

const test = require('node:test');
const assert = require('node:assert');

const S = require('./perito-scenarios.js');
const { INGS, SPP } = require('./substrate-catalog.js');

const CAP = 300; // structuralSeedCap por defecto de searchScenarios

const roleById = (ings = INGS) => new Map(ings.map(g => [g.id, g.role]));
const ROLES = roleById();
const SUPP_ROLES = ['suplemento_n', 'suplemento_medio'];

const seedsFor = sKey => S.generateStructuralSeeds({
  targetKey: sKey,
  ingredients: INGS,
  spp: SPP,
  useStock: false,
  profileKey: 'produccion',
});

const cupo = sKey => S.cheapSeedRank(seedsFor(sKey), INGS).slice(0, CAP);

const idsIn = (seeds, roles) => {
  const out = new Set();
  seeds.forEach(s => (s.recipe || []).forEach(r => {
    if (roles.includes(ROLES.get(r.id))) out.add(r.id);
  }));
  return out;
};
const baseIdsIn = seeds => idsIn(seeds, ['base_carbono']);
const suppIdsIn = seeds => idsIn(seeds, SUPP_ROLES);

const topSuppShare = seeds => {
  const counts = new Map();
  seeds.forEach(s => (s.recipe || []).forEach(r => {
    if (SUPP_ROLES.includes(ROLES.get(r.id))) counts.set(r.id, (counts.get(r.id) || 0) + 1);
  }));
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
  return top ? { id: top[0], share: top[1] / seeds.length } : { id: null, share: 0 };
};

test('el cupo de Orellana gris cubre al menos 20 suplementos distintos', () => {
  const ids = suppIdsIn(cupo('p_ostreatus_gris'));
  assert.ok(ids.size >= 20, `suplementos distintos (por id en receta): ${ids.size}, esperado >= 20`);
});

test('el cupo de Orellana gris conserva al menos 30 bases distintas', () => {
  const ids = baseIdsIn(cupo('p_ostreatus_gris'));
  assert.ok(ids.size >= 30, `bases distintas (por id en receta): ${ids.size}, esperado >= 30`);
});

test('ningun suplemento ocupa mas del 30 % del cupo de Orellana gris', () => {
  const top = topSuppShare(cupo('p_ostreatus_gris'));
  assert.ok(top.share <= 0.30, `${top.id} ocupa ${Math.round(top.share * 100)} % del cupo (por id en receta), esperado <= 30 %`);
});

test('salvado_trigo entra al cupo de Orellana gris', () => {
  const inCupo = cupo('p_ostreatus_gris').some(s => (s.recipe || []).some(r => r.id === 'salvado_trigo'));
  assert.ok(inCupo, 'salvado_trigo no sobrevive al cupo pese a estar en el pool de semillas');
});

test('un pool menor que el cupo se devuelve completo', () => {
  // El conjunto, no solo la cantidad: comparar longitudes dejaría pasar un
  // intercambio, una semilla duplicada, o una perdida y otra añadida.
  //
  // El ORDEN no se fija a propósito. searchScenarios solo llama a
  // cheapSeedRank cuando combinedSeeds.length > structuralSeedCap, así que
  // con un pool menor que el cupo esta función no corre en producción y su
  // orden no se observa. Lo que debe sostenerse es que no pierde ni inventa.
  const seeds = seedsFor('reishi');
  assert.ok(seeds.length < CAP, `reishi genera ${seeds.length} semillas, se esperaba un pool menor que ${CAP}`);
  const multiset = list => list.map(s => S.canonicalRecipeKey(s.recipe)).sort();
  assert.deepEqual(multiset(S.cheapSeedRank(seeds, INGS)), multiset(seeds));
});

test('dos corridas con las mismas entradas dan el mismo orden', () => {
  const keys = () => cupo('p_ostreatus_gris').map(s => S.canonicalRecipeKey(s.recipe));
  assert.deepEqual(keys(), keys());
});

test('una semilla sin base de carbono conserva su lugar', () => {
  const solo = [{ recipe: [{ id: 'salvado_trigo', p: 100 }] }];
  assert.equal(S.cheapSeedRank(solo, INGS).length, 1);
});

test('el empate de dominancia se resuelve por id ascendente', () => {
  const r = [{ id: 'paja_trigo', p: 40 }, { id: 'paja_cebada', p: 40 }];
  assert.equal(S.dominantBaseId(r, ROLES), 'paja_cebada');
});

test('un id ausente del catalogo no lanza y cuesta cero', () => {
  const solo = [{ recipe: [{ id: 'no_existe', p: 50 }, { id: 'paja_trigo', p: 50 }] }];
  assert.equal(S.cheapSeedRank(solo, INGS).length, 1);
});

// ── Candidatas a añadir (makeMutations) ────────────────────────────────────
//
// makeMutations NO filtra por especie: recibe el catálogo completo que el
// llamador le pasa (searchScenarios:1818) y la compatibilidad la aplica
// evaluateScenario más adelante. Por eso el cupo se mide contra el catálogo,
// no contra los insumos compatibles con una especie.

const BASE_RECIPE = [{ id: 'aserrin_roble', p: 80 }, { id: 'salvado_arroz', p: 20 }];
const ADD_CAP = 20; // addIngredientCap por defecto

const addMutationsFor = (ings = INGS, opts = {}) => S.makeMutations({
  recipe: BASE_RECIPE,
  ingredients: ings,
  stepPct: 4,
  ...opts,
}).filter(m => m.type === 'set');

const roleOf = id => ROLES.get(id);

test('las candidatas a anadir cubren todo rol con existencias', () => {
  // 8 roles tienen candidatas y el cupo es 20, así que la ronda alcanza para
  // todos. Hoy aparecen 5: los 20 más baratos del catálogo.
  const disponibles = new Set(INGS
    .filter(g => !BASE_RECIPE.some(r => r.id === g.id))
    .map(g => g.role));
  const cubiertos = new Set(addMutationsFor().map(m => roleOf(m.id)));
  const faltan = [...disponibles].filter(r => !cubiertos.has(r)).sort();
  assert.deepEqual(faltan, [], `roles con candidatas pero sin representante: ${faltan.join(', ')}`);
});

test('un aditivo mineral entra aunque no sea de los mas baratos del catalogo', () => {
  // Lo que el reparto por roles sí alcanza: un rol entero que el orden global
  // por costo dejaba fuera. Dentro de cada rol el orden sigue siendo por costo
  // (así lo fija el diseño), así que un insumo caro DENTRO de un rol con
  // muchas candidatas —salvado_trigo es el 17.º de 23 en suplemento_n— sigue
  // fuera del alcance de una mutación. Ver la nota del informe final.
  const ids = new Set(addMutationsFor().map(m => m.id));
  const minerales = INGS.filter(g => g.role === 'aditivo_estructura').map(g => g.id);
  assert.ok(minerales.some(id => ids.has(id)),
    `ningun aditivo_estructura entre las candidatas; disponibles: ${minerales.join(', ')}`);
});

test('el cupo de candidatas se respeta sobre el catalogo completo', () => {
  assert.equal(addMutationsFor().length, ADD_CAP);
});

test('un rol sin candidatas no reduce el cupo ni lanza', () => {
  // Bodega con solo bases y suplementos: ningún aireador, ningún aditivo.
  const pool = INGS.filter(g => ['base_carbono', 'suplemento_n'].includes(g.role));
  const stockIds = new Set(pool.map(g => g.id));
  const muts = addMutationsFor(INGS, { useStock: true, stockIds });
  const disponibles = pool.filter(g => !BASE_RECIPE.some(r => r.id === g.id)).length;
  assert.equal(muts.length, Math.min(ADD_CAP, disponibles));
  assert.ok(muts.every(m => stockIds.has(m.id)), 'una candidata no está en bodega');
});

test('el orden de las candidatas no depende del orden del catalogo', () => {
  const a = addMutationsFor(INGS).map(m => m.id);
  const b = addMutationsFor(INGS.slice().reverse()).map(m => m.id);
  assert.deepEqual(a, b);
});
