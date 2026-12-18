'use strict';
// A1 del plan de predicción: propiedades que analyze() debe cumplir sin importar el
// valor exacto de la EB. Las que hoy FALLAN son defectos conocidos y se declaran
// `todo`: no rompen la suite, pero salen en el reporte y se activan (se les quita
// `todo`) en el cambio del modelo que las corrige (C0a, C1, C4, C5b …).
const { test } = require('node:test');
const assert = require('node:assert/strict');

const cat = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');

const an = (recipe, sKey) => analyze(recipe, sKey, cat.INGS, cat.SPP);
const scale = (recipe, k) => recipe.map((r) => ({ ...r, p: +(r.p * k).toFixed(6) }));

// ── Propiedades vigentes ──────────────────────────────────────────────────────

test('toda receta de PRESETS da EB finita, ≥ 0 y ≤ eb_optimal de su especie', () => {
  for (const [key, preset] of Object.entries(cat.PRESETS)) {
    const sp = cat.SPP[preset.s];
    const a = an(preset.i, preset.s);
    assert.ok(Number.isFinite(a.eb), `${key}: EB no finita`);
    assert.ok(a.eb >= 0, `${key}: EB negativa (${a.eb})`);
    assert.ok(a.eb <= sp.eb_optimal + 1e-9, `${key}: EB ${a.eb} sobre eb_optimal ${sp.eb_optimal}`);
  }
});

test('la banda de incertidumbre contiene la EB central y no es negativa', () => {
  for (const [key, preset] of Object.entries(cat.PRESETS)) {
    const a = an(preset.i, preset.s);
    assert.ok(a.ebLow >= 0, `${key}: ebLow negativa`);
    assert.ok(a.ebLow <= Math.round(a.eb) && Math.round(a.eb) <= a.ebHigh, `${key}: banda ${a.ebLow}–${a.ebHigh} no contiene ${a.eb}`);
  }
});

test('analyze es determinista', () => {
  for (const preset of Object.values(cat.PRESETS)) {
    assert.equal(an(preset.i, preset.s).eb, an(preset.i, preset.s).eb);
  }
});

test('receta vacía no produce análisis', () => {
  assert.equal(analyze([], 'p_ostreatus_gris', cat.INGS, cat.SPP), null);
});

test('cambiar el orden de los ingredientes no cambia la EB', () => {
  const preset = cat.PRESETS.orellana_gris_basica;
  const a = an(preset.i, preset.s);
  const b = an([...preset.i].reverse(), preset.s);
  assert.equal(b.eb, a.eb);
});

// ── Defectos conocidos (todo): se activan en el cambio que los corrige ───────

test('C0a: los porcentajes de composición no dependen de la escala de la receta (×0,5)', () => {
  const preset = cat.PRESETS.orellana_gris_basica;
  const a = an(preset.i, preset.s);
  const b = an(scale(preset.i, 0.5), preset.s);
  for (const k of ['suppP', 'suppMedP', 'suppEffectiveP', 'baseP', 'addP', 'cafeP', 'airP', 'densaP', 'cn', 'avgN']) {
    assert.ok(Math.abs(a[k] - b[k]) < 1e-6, `${k}: ${a[k]} vs ${b[k]}`);
  }
});

test('C0a: el efecto del balance sobre la EB se conserva aparte (×0,95 fuera de 95–105)', () => {
  const preset = cat.PRESETS.orellana_gris_basica;
  const a = an(preset.i, preset.s);
  const b = an(scale(preset.i, 0.5), preset.s);
  assert.ok(Math.abs(b.eb - a.eb * 0.95) < 1e-9, `${b.eb} vs ${a.eb * 0.95}`);
  assert.equal(b.tot, 50);
});

test('C1: una receta con aserrín de pino fresco (prohibido) no predice EB > 0', () => {
  const recipe = [{ id: 'aserrin_pino', p: 79 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 1 }];
  assert.equal(an(recipe, 'p_ostreatus_gris').eb, 0);
});

test('C4: sobre supplementation_max la EB no crece al añadir más suplemento (gris 20 % vs 50 %)', () => {
  const at = (s) => an([{ id: 'paja_trigo', p: 99 - s }, { id: 'salvado_trigo', p: s }, { id: 'carbonato_calcio', p: 1 }], 'p_ostreatus_gris').eb;
  assert.ok(at(50) <= at(20), `50 % → ${at(50)} sobre 20 % → ${at(20)}`);
});

test('C5b: yeso al 30 % no deja la EB igual que al 2 %', () => {
  const at = (y) => an([{ id: 'paja_trigo', p: 78 - y + 2 }, { id: 'salvado_trigo', p: 20 }, { id: 'yeso', p: y }], 'p_ostreatus_gris').eb;
  assert.ok(at(30) < at(2));
});

test('C7: sin N ni C:N en rango la EB queda en el piso y se marca como piso del modelo (gris con 0 % de salvado)', () => {
  const a = an([{ id: 'paja_trigo', p: 99 }, { id: 'carbonato_calcio', p: 1 }], 'p_ostreatus_gris');
  assert.equal(a.ebAtFloor, true);
  assert.equal(an(cat.PRESETS.orellana_gris_basica.i, 'p_ostreatus_gris').ebAtFloor, false);
});

test('C1: evaluateScenario descarta una receta con aserrín de pino fresco', () => {
  Object.assign(globalThis, cat);
  globalThis.SetasScoring = require('./scoring.js');
  const S = require('./perito-scenarios.js');
  const recipe = [{ id: 'aserrin_pino', p: 79 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 1 }];
  const r = S.evaluateScenario({
    recipe, context: { sKey: 'p_ostreatus_gris' }, ingredients: cat.INGS,
    profile: { maxSupp: 100, maxCafe: 100 },
    analyze: (rec) => analyze(rec, 'p_ostreatus_gris', cat.INGS, cat.SPP),
    score: (a) => ({ score: 50, provenance: {}, a }),
  });
  assert.equal(r.allowed, false);
  assert.ok(r.constraintFailures.includes('ingredient_inhibitory:aserrin_pino'), r.constraintFailures.join());
});

test('C5b: dosis dentro de la KB (yeso 2 %, carbonato 1 %) no reciben castigo', () => {
  const a = an([{ id: 'paja_trigo', p: 77 }, { id: 'salvado_trigo', p: 20 }, { id: 'yeso', p: 2 }, { id: 'carbonato_calcio', p: 1 }], 'p_ostreatus_gris');
  assert.equal(a.ebMods.addF, 1);
  assert.deepEqual(a.additiveExcess, []);
});

test('C5b: el exceso se informa y cada punto resta 1 % (carbonato 5 % → 4 puntos de exceso)', () => {
  const a = an([{ id: 'paja_trigo', p: 74 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 5 }, { id: 'yeso', p: 1 }], 'p_ostreatus_gris');
  assert.equal(a.additiveExcess.length, 1);
  assert.equal(a.additiveExcess[0].id, 'carbonato_calcio');
  assert.ok(Math.abs(a.ebMods.addF - 0.96) < 1e-9);
});

test('C5b: las dosis coinciden con KB_ADDITIVE_MAX_PCT del Perito', () => {
  const { KB_ADDITIVE_MAX_PCT } = require('./perito-advisor.js');
  assert.deepEqual(KB_ADDITIVE_MAX_PCT, { carbonato_calcio: 1, yeso: 2 });
  const src = require('fs').readFileSync(require('path').join(__dirname, 'substrate-analysis.js'), 'utf8');
  assert.match(src, /ADDITIVE_DOSE_MAX_PCT=\{carbonato_calcio:1,yeso:2\}/);
});

test('C6: la melena (madera dura es su base) no recibe castigo de digestibilidad; enoki sí', () => {
  const dig = [{ id: 'paja_arroz', p: 60 }, { id: 'salvado_trigo', p: 38 }, { id: 'carbonato_calcio', p: 1 }, { id: 'yeso', p: 1 }];
  assert.equal(an(cat.PRESETS.melena_leon_bioest.i, 'lions_mane').ebMods.digF, 1);
  const lowDig = an([{ id: 'aserrin_roble', p: 79 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 1 }], 'enoki');
  assert.ok(lowDig.avgDig < 6 && lowDig.ebMods.digF < 1, `digF enoki ${lowDig.ebMods.digF}`);
  assert.equal(an(dig, 'lions_mane').ebMods.digF, 1);
});

test('C2/C8: el crédito de C:N cae monótonamente, en el borde vale el piso de cola y sigue bajando fuera del rango', () => {
  const { FACTOR_TAIL_FLOOR, FACTOR_TAIL_DECAY } = require('./substrate-analysis.js');
  const sp = { name: 'x', cn_optimal: { min: 10, max: 40, ideal: 20 }, n_optimal: { min: 1, max: 2, ideal: 1.5 }, eb_baseline: 50, eb_optimal: 100, supplementation_max: 20 };
  const mk = (cnVal) => ({ id: 'x', name: 'x', cat: 'base', cn: cnVal, n: 1.5, c: cnVal * 1.5, moisture: 0, cra: 3, ph: 6.5, dig: 7, role: 'base_carbono', cs: ['sx'], cost: 1 });
  const ebAt = (cnVal) => analyze([{ id: 'x', p: 100 }], 'sx', [mk(cnVal)], { sx: sp }).eb;
  const low = [5, 8, 10, 12, 15, 18, 20].map(ebAt);
  const high = [20, 25, 30, 35, 40, 60, 120].map(ebAt);
  for (let i = 1; i < low.length; i++) assert.ok(low[i] >= low[i - 1] - 1e-9, `lado bajo ${low}`);
  for (let i = 1; i < high.length; i++) assert.ok(high[i] <= high[i - 1] + 1e-9, `lado alto ${high}`);
  // En el ideal los dos factores valen 1.
  assert.ok(Math.abs(ebAt(20) - 100) < 1e-9);
  // Borde del rango: cF = piso de cola, no 0. N está en su ideal (nF = 1).
  const edge = 50 + 50 * (FACTOR_TAIL_FLOOR * 0.6 + 0.4);
  assert.ok(Math.abs(ebAt(10) - edge) < 1e-9, `mín ${ebAt(10)}`);
  assert.ok(Math.abs(ebAt(40) - edge) < 1e-9, `máx ${ebAt(40)}`);
  // Fuera del rango decae desde ese piso: a un semirrango de distancia, exp(-decay).
  const outside = 50 + 50 * (FACTOR_TAIL_FLOOR * Math.exp(-FACTOR_TAIL_DECAY) * 0.6 + 0.4);
  assert.ok(Math.abs(ebAt(60) - outside) < 1e-9, `fuera ${ebAt(60)}`);
  // Y sigue siendo estrictamente menor que en el borde: C:N 71 y C:N 300 ya no empatan.
  assert.ok(ebAt(60) < ebAt(40) && ebAt(300) < ebAt(60));
  assert.equal(analyze([{ id: 'x', p: 100 }], 'sx', [mk(60)], { sx: sp }).ebExtrapolated, true);
  assert.equal(analyze([{ id: 'x', p: 100 }], 'sx', [mk(20)], { sx: sp }).ebExtrapolated, false);
});

test('C9: en degradadores de lignina el C:N pesa 0,40; en el resto 0,60', () => {
  const { LIGNIN_DEGRADERS } = require('./substrate-analysis.js');
  assert.deepEqual(LIGNIN_DEGRADERS, ['shiitake', 'reishi', 'lions_mane']);
  // Misma receta y mismos rangos: solo cambia el peso del C:N, que está fuera de rango.
  const base = { cn_optimal: { min: 35, max: 70, ideal: 50 }, n_optimal: { min: 0.6, max: 1.2, ideal: 0.9 }, eb_baseline: 45, eb_optimal: 85, supplementation_max: 20 };
  const spp = { shiitake: { name: 'lig', ...base }, enoki: { name: 'nolig', ...base } };
  const ings = [{ id: 'w', name: 'w', cat: 'base', cn: 214.9, n: 0.27, c: 58, moisture: 12, cra: 3, ph: 5, dig: 3, role: 'base_carbono', cs: ['shiitake', 'enoki'], cost: 1 },
    { id: 'salvado_trigo', name: 'salvado', cat: 'sup', cn: 16, n: 2.8, c: 45, moisture: 12, cra: 3, ph: 6.2, dig: 8, role: 'suplemento_n', cs: ['shiitake', 'enoki'], cost: 1 }];
  const rec = [{ id: 'w', p: 80 }, { id: 'salvado_trigo', p: 20 }];
  const lig = analyze(rec, 'shiitake', ings, spp);
  const noLig = analyze(rec, 'enoki', ings, spp);
  // Con C:N castigado y N casi en rango, pesar menos el C:N sube la EB del degradador.
  assert.ok(lig.eb > noLig.eb, `lig ${lig.eb} vs ${noLig.eb}`);
});

// ── C4: factor de dosis aislado ───────────────────────────────────────────────
const { supplementDoseFactor } = require('./substrate-analysis.js');

test('C4 (factor): vale 1 hasta el umbral, no crece, está en [0,45; 1] y es continuo en el umbral', () => {
  for (const smax of [15, 20, 25, 55]) {
    assert.equal(supplementDoseFactor(0, smax), 1);
    assert.equal(supplementDoseFactor(smax, smax), 1);
    assert.ok(supplementDoseFactor(smax + 1e-9, smax) > 1 - 1e-6, 'continuo en el umbral');
    let prev = 1;
    for (let s = smax; s <= 100; s += 0.5) {
      const f = supplementDoseFactor(s, smax);
      assert.ok(f <= prev + 1e-12 && f >= 0.45 && f <= 1, `smax ${smax}, s ${s}: ${f}`);
      prev = f;
    }
  }
  assert.equal(supplementDoseFactor(NaN, 20), 1);
  assert.equal(supplementDoseFactor(40, undefined), 1);
});

test('C4 (recetas de referencia, medido): sustituye el ×0,85 fijo, no se acumula con él', () => {
  // Gris, umbral 20: 25 % de suplemento → factor 0,625 de exceso 5 → 1 - 0,15·5/10 = 0,925.
  const mk = (s) => an([{ id: 'paja_trigo', p: 99 - s }, { id: 'salvado_trigo', p: s }, { id: 'carbonato_calcio', p: 1 }], 'p_ostreatus_gris');
  const a = mk(25);
  assert.ok(Math.abs(supplementDoseFactor(25, cat.SPP.p_ostreatus_gris.supplementation_max) - 0.925) < 1e-12);
  assert.ok(a.eb > 0);
  // Observación (no propiedad del factor): la EB total sí baja de 20 % a 50 %.
  assert.ok(mk(50).eb < mk(20).eb);
});

// ── C5: procedencia del pH ────────────────────────────────────────────────────
test('C5: el pH sin medir se marca estimado y no castiga la EB (phF = 1) aunque salga del rango', () => {
  const a = an(cat.PRESETS.reishi_especialista.i, 'reishi');
  assert.equal(a.phSource, 'estimated');
  assert.equal(a.ebMods.phF, 1);
  assert.equal(a.phEstimateOutOfRange, a.avgPh < cat.SPP.reishi.ph_optimal.min || a.avgPh > cat.SPP.reishi.ph_optimal.max);
});

test('C5: con pH medido de la mezcla phF recupera su fórmula y la fuente es measured', () => {
  const recipe = cat.PRESETS.orellana_gris_basica.i;
  const measured = analyze(recipe, 'p_ostreatus_gris', cat.INGS, cat.SPP, { phMeasured: 4.5 });
  assert.equal(measured.phSource, 'measured');
  assert.equal(measured.avgPh, 4.5);
  assert.ok(measured.ebMods.phF < 1, `phF ${measured.ebMods.phF}`);
  assert.equal(measured.phEstimateOutOfRange, false);
  const ok = analyze(recipe, 'p_ostreatus_gris', cat.INGS, cat.SPP, { phMeasured: 6.8 });
  assert.equal(ok.ebMods.phF, 1);
  assert.ok(measured.eb < ok.eb);
});

test('C5: la cal a 12,4 no mueve la EB por el pH estimado (shiitake con 0 % y 1 % de cal)', () => {
  const at = (cal) => an([{ id: 'aserrin_roble', p: 79 - cal }, { id: 'salvado_trigo', p: 20 }, { id: 'cal_hidratada', p: cal }, { id: 'carbonato_calcio', p: 1 }], 'shiitake');
  assert.equal(at(1).ebMods.phF, 1);
  assert.equal(at(0).ebMods.phF, 1);
});
