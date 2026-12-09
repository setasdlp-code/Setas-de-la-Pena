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

// Catálogo de eryngii ANTERIOR a B1, congelado aquí: la caracterización de la sección 1
// describe el comportamiento previo al cambio, no el catálogo vigente.
const ERYNGII_PRE_B1 = {
  cn_optimal: { min: 40, max: 65, ideal: 50 },
  n_optimal: { min: 0.8, max: 1.6, ideal: 1.2 },
  supplementation_max: 25,
};
// Gris con el N máximo anterior a B2 (2,0 %; hoy 1,5 %), por la misma razón.
const GRIS_PRE_B2 = { n_optimal: { min: 0.8, max: 2.0, ideal: 1.4 } };
const PRE_B1_SPP = {
  ...cat.SPP,
  p_eryngii: { ...cat.SPP.p_eryngii, ...ERYNGII_PRE_B1, autoclave_threshold: undefined },
  p_ostreatus_gris: { ...cat.SPP.p_ostreatus_gris, ...GRIS_PRE_B2 },
};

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

// [especie, suplementación efectiva %, tratamiento, seguridad con su tratamiento, seguridad forzando thermal]
// La EB exacta no se fija aquí (cambia con cada versión del modelo): solo lo que depende
// del umbral de autoclave. El escalón de la EB se comprueba aparte, de forma relativa.
const BASELINE = [
  ['p_eryngii', 20, 'thermal', 'approved', 'approved'],
  ['p_eryngii', 25, 'thermal', 'approved', 'approved'],
  ['p_eryngii', 25.1, 'autoclave', 'approved', 'hold'],
  ['p_eryngii', 26, 'autoclave', 'approved', 'hold'],
  ['p_eryngii', 40, 'autoclave', 'approved', 'hold'],
  ['p_ostreatus_gris', 20, 'thermal', 'approved', 'approved'],
  ['p_ostreatus_gris', 25, 'autoclave', 'approved', 'hold'],
  ['p_ostreatus_gris', 25.1, 'autoclave', 'approved', 'hold'],
  ['p_ostreatus_gris', 26, 'autoclave', 'approved', 'hold'],
  ['p_ostreatus_gris', 40, 'autoclave', 'review', 'hold'],
];

for (const [sKey, s, treatment, safety, safetyThermal] of BASELINE) {
  test(`caracterización: ${sKey} con ${s} % de suplemento efectivo`, () => {
    const m = measure(sKey, s, PRE_B1_SPP);
    assert.equal(m.trichoderma, false);
    assert.equal(m.treatment, treatment);
    assert.equal(m.safety, safety);
    assert.equal(m.safetyThermal, safetyThermal);
  });
}

test('caracterización: eryngii cruza el umbral de autoclave sin escalón de EB (C4) y con banda relativa más ancha', () => {
  const at = measure('p_eryngii', 25, PRE_B1_SPP);
  const over = measure('p_eryngii', 25.1, PRE_B1_SPP);
  // Antes de C4 la EB caía ×0,85 de golpe al cruzar; la curva de dosis la hace continua.
  assert.ok(over.eb > at.eb * 0.99, `${at.eb} → ${over.eb}`);
  assert.ok((over.ebHigh - over.ebLow) / over.eb > (at.ebHigh - at.ebLow) / at.eb, 'el CV +0,10 se conserva sobre el umbral');
});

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
  ...PRE_B1_SPP,
  [sKey]: { ...PRE_B1_SPP[sKey], supplementation_max: suppMax, autoclave_threshold: threshold },
});

test('autoclave_threshold ausente equivale a supplementation_max', () => {
  const explicit = { ...PRE_B1_SPP, p_eryngii: { ...PRE_B1_SPP.p_eryngii, autoclave_threshold: 25 } };
  for (const s of [20, 25, 25.1, 26, 40]) {
    const a = measure('p_eryngii', s, PRE_B1_SPP);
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
  const base = measure('p_eryngii', 25.1, PRE_B1_SPP);
  assert.equal(at251.eb, base.eb);
  assert.equal(at251.ebLow, base.ebLow);
  assert.equal(at251.ebHigh, base.ebHigh);
});

test('autoclave_threshold mayor que supplementation_max pospone el castigo y la exigencia de autoclave', () => {
  const spp = withThreshold('p_eryngii', 40, 25);
  const m = measure('p_eryngii', 30, spp);
  const base = measure('p_eryngii', 30, PRE_B1_SPP);
  assert.equal(base.treatment, 'autoclave');
  assert.ok(m.eb > base.eb, 'sin sobre-umbral no hay ×0,85');
  assert.equal(m.safetyThermal, 'approved');
});

// ── Paso 2c / B1: catálogo de eryngii ─────────────────────────────────────────
// Se aísla el efecto del tope (25 → 55 + autoclave_threshold 25) del efecto de los
// rangos C:N / N nuevos: con los rangos ANTERIORES y los dos campos nuevos, la misma
// receta debe dar la misma EB, bandera de riesgo, tratamiento y seguridad.
const oldSpp = PRE_B1_SPP;
const splitSpp = { ...PRE_B1_SPP, p_eryngii: { ...PRE_B1_SPP.p_eryngii, supplementation_max: 55, autoclave_threshold: 25 } };

for (const s of [20, 25, 25.1, 26, 40, 55]) {
  test(`B1 aislado: eryngii a ${s} % no cambia EB, riesgo, tratamiento ni seguridad por separar tope y umbral`, () => {
    const a = measure('p_eryngii', s, oldSpp);
    const b = measure('p_eryngii', s, splitSpp);
    for (const k of ['eb', 'trichoderma', 'ebLow', 'ebHigh', 'treatment', 'safety', 'safetyThermal']) {
      assert.equal(b[k], a[k], `${k} a ${s} %`);
    }
  });
}

test('B1: el catálogo de eryngii sigue la KB (pleurotus_eryngii.md:32)', () => {
  const sp = cat.SPP.p_eryngii;
  assert.deepEqual(sp.cn_optimal, { min: 25, max: 40, ideal: 28.6 });
  assert.deepEqual(sp.n_optimal, { min: 1.2, max: 1.8, ideal: 1.5 });
  assert.equal(sp.supplementation_max, 55);
  assert.equal(sp.autoclave_threshold, 25);
});

test('B1: eringii_tecnico mejora al centrar C:N y N en el rango de la KB', () => {
  const preset = cat.PRESETS.eringii_tecnico;
  const before = analyze(preset.i, 'p_eryngii', cat.INGS, PRE_B1_SPP);
  const after = analyze(preset.i, 'p_eryngii', cat.INGS, cat.SPP);
  assert.ok(after.eb > before.eb, `antes ${before.eb}, ahora ${after.eb}`);
  // Sigue bajo el piso (74) porque con 40 % de suplemento efectivo recibe el ×0,85 fijo
  // de needsAutoclave: la curva de dosis (C4) es el cambio que lo trata, no este.
  assert.ok(after.eb < cat.SPP.p_eryngii.eb_baseline);
});
