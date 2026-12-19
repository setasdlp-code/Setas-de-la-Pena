'use strict';
// Invariantes del modelo de EB (2026-12-19).
//
// Estas pruebas no fijan cifras: fijan propiedades que la EB debe cumplir sea cual sea el
// número. Un número congelado avisa de que algo cambió; una invariante avisa de que algo
// quedó mal. El error que motivó esta suite ya ocurrió en producción: con sobre-suplementación
// el umbral subía y el castigo bajaba, así que la receta con MÁS salvado puntuaba por encima
// de la misma con menos (corregido en eb-heuristic-4).
//
// Ninguna invariante dice que el modelo acierte. Eso es `npm run perito:regression`, que
// necesita lotes con EB medida.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyze, excessNFactor, supplementDoseFactor, EXCESS_N_FACTOR_FLOOR } = require('./substrate-analysis.js');
const cat = require('./substrate-catalog.js');

// Especie e ingredientes sintéticos: rangos conocidos y un suplemento con N alto para poder
// recorrer el umbral de exceso. El catálogo de producción se usa aparte, en los barridos.
const SP = {
  name: 'Sintética', cn_optimal: { min: 25, max: 50, ideal: 35 }, n_optimal: { min: 0.8, max: 1.5, ideal: 1.2 },
  ph_optimal: { min: 5, max: 7 }, moisture: { ideal: 65 }, eb_baseline: 40, eb_optimal: 120,
  supplementation_max: 60, autoclave_threshold: 60, spawn_rate: 8,
};
const SPP = { sx: SP };
const INGS = [
  { id: 'base', name: 'Base', cat: 'base', cn: 80, n: 0.6, c: 48, moisture: 10, cra: 3, ph: 6, dig: 7, role: 'base_carbono', cs: ['sx'], cost: 1000 },
  { id: 'sup', name: 'Suplemento', cat: 'sup', cn: 4, n: 9, c: 36, moisture: 10, cra: 3, ph: 6.2, dig: 8, role: 'suplemento_n', cs: ['sx'], cost: 4000 },
];
const at = (supPct, extra = {}) => analyze([{ id: 'base', p: 100 - supPct }, { id: 'sup', p: supPct }], 'sx', INGS, SPP, extra.phMeasured ?? null);
const range = (lo, hi, step) => { const out = []; for (let v = lo; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6); return out; };

test('invariante: ningún modificador de EB premia (todos en (0, 1])', () => {
  for (const sup of range(0, 60, 0.5)) {
    const a = at(sup);
    for (const [k, v] of Object.entries(a.ebMods)) {
      assert.ok(Number.isFinite(v) && v > 0 && v <= 1, `ebMods.${k} = ${v} con suplemento ${sup} %`);
    }
  }
});

test('invariante: la EB nunca es NaN, infinita ni negativa en todo el barrido', () => {
  for (const sup of range(0, 100, 0.25)) {
    const a = at(sup);
    assert.ok(Number.isFinite(a.eb) && a.eb >= 0, `eb = ${a.eb} con suplemento ${sup} %`);
    assert.ok(Number.isFinite(a.cn) && a.cn > 0, `cn = ${a.cn} con suplemento ${sup} %`);
    assert.ok(Number.isFinite(a.ebCv) && a.ebCv > 0, `ebCv = ${a.ebCv} con suplemento ${sup} %`);
    assert.ok(a.ebLow <= Math.round(a.eb) && Math.round(a.eb) <= a.ebHigh, `banda ${a.ebLow}-${a.ebHigh} no contiene ${a.eb}`);
  }
});

test('invariante: la EB no da saltos grandes entre recetas casi idénticas (sin escalones)', () => {
  // Paso de 0,01 % de suplemento. Un cambio así no puede mover la EB más de 1,5 puntos:
  // por encima de eso hay un escalón, que es lo que C4 y C11 eliminaron.
  let peor = { salto: 0, sup: null };
  let prev = null;
  for (const sup of range(0, 60, 0.01)) {
    const eb = at(sup).eb;
    if (prev !== null) {
      const salto = Math.abs(eb - prev);
      if (salto > peor.salto) peor = { salto, sup };
    }
    prev = eb;
  }
  assert.ok(peor.salto <= 1.5, `salto de ${peor.salto.toFixed(2)} EB con suplemento ${peor.sup} %`);
});

test('invariante: el castigo por N excesivo es continuo en el umbral, monótono y acotado', () => {
  const umbral = SP.n_optimal.max * 1.15;
  assert.equal(excessNFactor(umbral, umbral), 1);
  assert.ok(Math.abs(excessNFactor(umbral + 1e-9, umbral) - 1) < 1e-6);
  let prev = 1;
  for (const n of range(umbral, umbral * 2, umbral / 200)) {
    const f = excessNFactor(n, umbral);
    assert.ok(f <= prev + 1e-12, `no monótono en N ${n}`);
    assert.ok(f >= EXCESS_N_FACTOR_FLOOR - 1e-12, `por debajo del suelo en N ${n}`);
    prev = f;
  }
  assert.ok(Math.abs(excessNFactor(umbral * 5, umbral) - EXCESS_N_FACTOR_FLOOR) < 1e-12);
  // Y la bandera de aviso sigue encendiéndose en el umbral, aunque la cantidad sea continua.
  const justoAntes = range(0, 60, 0.1).find((p) => at(p).avgN > umbral);
  assert.equal(at(justoAntes).trichoderma, true);
});

test('invariante: la curva de dosis de suplemento es continua en el umbral y no premia', () => {
  const umbral = SP.autoclave_threshold;
  assert.equal(supplementDoseFactor(umbral, umbral), 1);
  for (const p of range(umbral, umbral * 2, 0.1)) {
    const f = supplementDoseFactor(p, umbral);
    assert.ok(f > 0 && f <= 1, `factor ${f} con ${p} %`);
  }
});

test('invariante: escalar la receta solo cambia la EB por el castigo de balance', () => {
  // C0a normaliza la composición a base 100, así que las proporciones no se mueven; lo único
  // que ve el escalado es el castigo por balance fuera de 95–105, que es un defecto real de
  // formulación y no una propiedad de la mezcla. Cualquier otra diferencia sería un error.
  for (const sup of [0, 5, 20, 35, 60]) {
    const base = analyze([{ id: 'base', p: 100 - sup }, { id: 'sup', p: sup }], 'sx', INGS, SPP);
    for (const k of [0.5, 2, 3.7]) {
      const escalada = analyze([{ id: 'base', p: (100 - sup) * k }, { id: 'sup', p: sup * k }], 'sx', INGS, SPP);
      assert.ok(Math.abs(escalada.cn - base.cn) < 1e-9, `C:N con suplemento ${sup} % escalado ×${k}`);
      assert.ok(Math.abs(escalada.avgN - base.avgN) < 1e-9, `N con suplemento ${sup} % escalado ×${k}`);
      assert.ok(Math.abs(escalada.eb - base.eb * 0.95) < 1e-9, `suplemento ${sup} % escalado ×${k}: ${escalada.eb} vs ${base.eb} × 0,95`);
    }
  }
});

test('invariante: un pH medido dentro del rango nunca predice menos que uno fuera', () => {
  const dentro = analyze([{ id: 'base', p: 80 }, { id: 'sup', p: 20 }], 'sx', INGS, SPP, 6);
  for (const ph of [3, 4, 4.9, 7.1, 8, 9]) {
    const fuera = analyze([{ id: 'base', p: 80 }, { id: 'sup', p: 20 }], 'sx', INGS, SPP, ph);
    assert.ok(fuera.eb <= dentro.eb + 1e-9, `pH ${ph}: ${fuera.eb} > ${dentro.eb}`);
  }
});

test('invariante: el orden del listado de ingredientes no cambia el resultado', () => {
  const a = analyze([{ id: 'base', p: 75 }, { id: 'sup', p: 25 }], 'sx', INGS, SPP);
  const b = analyze([{ id: 'sup', p: 25 }, { id: 'base', p: 75 }], 'sx', INGS, SPP);
  for (const k of ['eb', 'cn', 'avgN', 'cost', 'avgPh']) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, `${k}: ${a[k]} vs ${b[k]}`);
});

test('invariante: en el catálogo de producción ninguna receta de referencia rompe la forma', () => {
  for (const [key, preset] of Object.entries(cat.PRESETS)) {
    const a = analyze(preset.i, preset.s, cat.INGS, cat.SPP);
    assert.ok(Number.isFinite(a.eb) && a.eb >= 0, `${key}: eb ${a.eb}`);
    assert.ok(a.ebLow <= a.ebHigh, `${key}: banda invertida ${a.ebLow}-${a.ebHigh}`);
    const sp = cat.SPP[preset.s];
    // La EB predicha no puede superar el óptimo de la especie: los factores solo castigan.
    assert.ok(a.eb <= sp.eb_optimal + 1e-9, `${key}: eb ${a.eb} > eb_optimal ${sp.eb_optimal}`);
    for (const [k, v] of Object.entries(a.ebMods || {})) assert.ok(v > 0 && v <= 1, `${key}: ebMods.${k} = ${v}`);
  }
});
