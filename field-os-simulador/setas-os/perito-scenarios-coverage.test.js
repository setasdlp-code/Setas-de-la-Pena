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
  const seeds = seedsFor('reishi');
  assert.ok(seeds.length < CAP, `reishi genera ${seeds.length} semillas, se esperaba un pool menor que ${CAP}`);
  assert.equal(S.cheapSeedRank(seeds, INGS).length, seeds.length);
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
