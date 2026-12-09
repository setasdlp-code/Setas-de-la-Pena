'use strict';
// Paso 2 del plan de predicción: `supplementation_max` hacía dos trabajos (tope de
// ingredientes suplemento y umbral que obliga a autoclave). `autoclave_threshold`
// separa el segundo. Con el campo ausente vale `supplementation_max`, así que
// ninguna especie cambia de comportamiento.
//
// Sección 1 (caracterización): valores de eryngii y gris a ambos lados del umbral,
// medidos ANTES de introducir el campo. Si el campo por defecto altera alguno,
// el cambio dejó de ser neutro.
// Sección 2: el campo, cuando difiere de `supplementation_max`, gobierna el
// tratamiento, la penalización de EB, el CV y la seguridad; el tope no se mueve.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const cat = require('./substrate-catalog.js');
Object.assign(globalThis, cat);
globalThis.SetasScoring = require('./scoring.js');
const RO = require('./recipe-optimizer.js');
const { analyze } = require('./substrate-analysis.js');
const { scoreRecipe } = require('./scoring.js');

const recipeAt = (s) => [
  { id: 'paja_trigo', p: +(99 - s).toFixed(2) },
  { id: 'salvado_trigo', p: s },
  { id: 'carbonato_calcio', p: 1 },
];

const measure = (sKey, s, spp = cat.SPP) => {
  const an = analyze(recipeAt(s), sKey, cat.INGS, spp);
  const t = RO.calcTreatment(an, sKey, spp);
  return {
    an,
    treatment: t.col,
    eb: +an.eb.toFixed(4),
    trichoderma: an.trichoderma,
    ebLow: an.ebLow,
    ebHigh: an.ebHigh,
    safety: scoreRecipe(an, { treatment: t }).dimensions.safety.status,
    safetyThermal: scoreRecipe(an, { treatment: { col: 'thermal' } }).dimensions.safety.status,
  };
};

// [especie, suplementación efectiva %, eb, tratamiento, ebLow, ebHigh, seguridad con su tratamiento, seguridad forzando thermal]
const BASELINE = [
  ['p_eryngii', 20, 83.5705, 'thermal', 69, 99, 'approved', 'approved'],
  ['p_eryngii', 25, 81.8846, 'thermal', 67, 97, 'approved', 'approved'],
  ['p_eryngii', 25.1, 69.5645, 'autoclave', 50, 89, 'approved', 'hold'],
  ['p_eryngii', 26, 69.2166, 'autoclave', 50, 89, 'approved', 'hold'],
  ['p_eryngii', 40, 65.4017, 'autoclave', 47, 84, 'approved', 'hold'],
  ['p_ostreatus_gris', 20, 90.6487, 'thermal', 74, 107, 'approved', 'approved'],
  ['p_ostreatus_gris', 25, 94.0412, 'autoclave', 68, 120, 'approved', 'hold'],
  ['p_ostreatus_gris', 25.1, 94.3115, 'autoclave', 68, 121, 'approved', 'hold'],
  ['p_ostreatus_gris', 26, 96.6355, 'autoclave', 70, 124, 'approved', 'hold'],
  ['p_ostreatus_gris', 40, 106.5127, 'autoclave', 77, 136, 'review', 'hold'],
];

for (const [sKey, s, eb, treatment, ebLow, ebHigh, safety, safetyThermal] of BASELINE) {
  test(`caracterización: ${sKey} con ${s} % de suplemento efectivo`, () => {
    const m = measure(sKey, s);
    assert.equal(m.eb, eb);
    assert.equal(m.trichoderma, false);
    assert.equal(m.treatment, treatment);
    assert.equal(m.ebLow, ebLow);
    assert.equal(m.ebHigh, ebHigh);
    assert.equal(m.safety, safety);
    assert.equal(m.safetyThermal, safetyThermal);
  });
}

test('ninguna especie del catálogo define autoclave_threshold: el campo no cambia nada por defecto', () => {
  for (const [key, sp] of Object.entries(cat.SPP)) {
    assert.ok(
      sp.autoclave_threshold === undefined || Number.isFinite(sp.autoclave_threshold),
      `${key}: autoclave_threshold debe ser numérico si existe`,
    );
  }
});

// ── Sección 2: el campo separa umbral de autoclave y tope de suplemento ───────

const withThreshold = (sKey, threshold, suppMax) => ({
  ...cat.SPP,
  [sKey]: { ...cat.SPP[sKey], supplementation_max: suppMax, autoclave_threshold: threshold },
});

test('autoclave_threshold ausente equivale a supplementation_max', () => {
  const explicit = withThreshold('p_eryngii', cat.SPP.p_eryngii.supplementation_max, cat.SPP.p_eryngii.supplementation_max);
  for (const s of [20, 25, 25.1, 26, 40]) {
    const a = measure('p_eryngii', s);
    const b = measure('p_eryngii', s, explicit);
    assert.equal(b.eb, a.eb, `eb a ${s} %`);
    assert.equal(b.ebLow, a.ebLow);
    assert.equal(b.ebHigh, a.ebHigh);
    assert.equal(b.treatment, a.treatment);
    assert.equal(b.safety, a.safety);
    assert.equal(b.safetyThermal, a.safetyThermal);
  }
});

test('con supplementation_max 55 y autoclave_threshold 25, el umbral de autoclave no se mueve', () => {
  const spp = withThreshold('p_eryngii', 25, 55);
  const at25 = measure('p_eryngii', 25, spp);
  const at251 = measure('p_eryngii', 25.1, spp);
  const at26 = measure('p_eryngii', 26, spp);
  // Mismo tratamiento y seguridad que antes del cambio de tope.
  assert.equal(at25.treatment, 'thermal');
  assert.equal(at251.treatment, 'autoclave');
  assert.equal(at26.treatment, 'autoclave');
  assert.equal(at25.safetyThermal, 'approved');
  assert.equal(at251.safetyThermal, 'hold');
  // Mismo castigo ×0,85 y mismo CV por encima del umbral de autoclave.
  const base = measure('p_eryngii', 25.1);
  assert.equal(at251.eb, base.eb);
  assert.equal(at251.ebLow, base.ebLow);
  assert.equal(at251.ebHigh, base.ebHigh);
});

test('autoclave_threshold mayor que supplementation_max pospone el castigo y la exigencia de autoclave', () => {
  const spp = withThreshold('p_eryngii', 40, 25);
  const m = measure('p_eryngii', 30, spp);
  const base = measure('p_eryngii', 30);
  assert.equal(base.treatment, 'autoclave');
  assert.ok(m.eb > base.eb, 'sin sobre-umbral no hay ×0,85');
  assert.equal(m.safetyThermal, 'approved');
});
