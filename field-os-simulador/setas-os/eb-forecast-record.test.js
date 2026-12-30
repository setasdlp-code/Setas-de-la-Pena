'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const cat = require('./substrate-catalog.js');
const { analyze, EB_MODEL_VERSION } = require('./substrate-analysis.js');
const scoring = require('./scoring.js');
const F = require('./eb-forecast-record.js');

const BASE = [{ id: 'aserrin_roble', p: 79 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 1 }];
// Igual que recipeEBForecast(an, null) en simulador-app.jsx: el pronóstico visible sin historial.
const visible = (an) => ({ ...scoring.scoreRecipe(an, { historyCalibration: null, __bridgeRecompute: true }).uncertainty.eb, value: an.eb, history: null });
const capture = (recipe = BASE, extra = {}) => {
  const an = analyze(recipe, 'shiitake');
  const fc = visible(an);
  return { an, fc, snap: F.captureForecast({ forecast: fc, analysis: an, recipe, sKey: 'shiitake', ings: cat.INGS, at: '2026-11-14T00:00:00Z', modelVersion: EB_MODEL_VERSION, ...extra }) };
};

test('guarda la banda visible de scoring, no la banda por CV de analyze()', () => {
  const { an, fc, snap } = capture();
  assert.equal(snap.schema, 'setas.eb-forecast.v1');
  assert.deepEqual([snap.shown.low, snap.shown.high], [fc.low, fc.high]);
  assert.equal(snap.shown.central, Math.round(fc.value));
  // C10 (eb-heuristic-19): la banda visible y la de analyze() salen del mismo CV, así que
  // ahora coinciden. Lo que se guarda sigue siendo la que vio el usuario, no la de analyze().
  assert.deepEqual([snap.shown.low, snap.shown.high], [visible(an).low, visible(an).high]);
  assert.equal(snap.confidence.scale, 'B');
  assert.equal(snap.modelVersion, EB_MODEL_VERSION);
});

test('sobrevive a una serialización (recarga) sin cambios', () => {
  const { snap } = capture();
  assert.deepEqual(JSON.parse(JSON.stringify(snap)), snap);
});

test('exige fecha y versión; sin banda no captura', () => {
  const an = analyze(BASE, 'shiitake');
  assert.throws(() => F.captureForecast({ forecast: visible(an), analysis: an, recipe: BASE, sKey: 'shiitake', ings: cat.INGS }));
  assert.equal(F.captureForecast({ forecast: {}, analysis: an, recipe: BASE, sKey: 'shiitake', ings: cat.INGS, at: 'x', modelVersion: 'v' }), null);
});

test('la huella cambia si cambia un valor efectivo de insumo con la misma receta', () => {
  const a = F.recipeFingerprint({ recipe: BASE, ings: cat.INGS, sp: cat.SPP.shiitake });
  const ings = cat.INGS.map((g) => (g.id === 'aserrin_roble' ? { ...g, n: 0.1 } : g));
  assert.notEqual(a, F.recipeFingerprint({ recipe: BASE, ings, sp: cat.SPP.shiitake }));
  assert.equal(a, F.recipeFingerprint({ recipe: [...BASE].reverse(), ings: cat.INGS, sp: cat.SPP.shiitake }));
});

test('declara supuestos: pH calculado y composición estimada del pellet', () => {
  const { snap } = capture(cat.PRESETS.shiitake_microlote_pellets_v1.i);
  const codes = snap.assumptions.map((a) => a.code);
  assert.ok(codes.includes('ph-calculated'));
  assert.ok(snap.assumptions.some((a) => a.code === 'estimated-composition' && a.ingredientId === 'pellets_weber_hickory'));
});

test('escritura única: un lote con pronóstico no lo reemplaza ni lo borra', () => {
  const { snap } = capture();
  const lote = { id: 'L1', forecastSnapshot: snap };
  assert.deepEqual(F.protectForecast(lote, { forecastSnapshot: { otro: 1 }, notas: 'x' }), { notas: 'x' });
  assert.deepEqual(F.protectForecast(lote, { forecastSnapshot: null }), {});
  assert.deepEqual(F.protectForecast({ id: 'L2' }, { forecastSnapshot: snap }), { forecastSnapshot: snap });
});

test('sin resultado final elegible no hay error; con cierre sí', () => {
  const { snap } = capture();
  const lote = { id: 'L1', peseSeco: 10, estado: 'fructificacion', forecastSnapshot: snap };
  const cos = [{ id: 'C1', loteId: 'L1', pesoFresco: 4000 }];
  const parcial = F.evaluateForecast(lote, cos);
  assert.equal(parcial.status, 'pendiente');
  assert.equal(parcial.errorAbs, null);
  const cerrado = F.evaluateForecast({ ...lote, estado: 'completado' }, cos);
  assert.equal(cerrado.status, 'evaluado');
  assert.equal(cerrado.actualEB, 40);
  assert.equal(cerrado.errorAbs, Math.abs(40 - snap.shown.central));
  assert.equal(cerrado.inBand, 40 >= snap.shown.low && 40 <= snap.shown.high);
  assert.equal(F.evaluateForecast({ id: 'L3' }, []).status, 'sin-pronostico');
});

test('cero solo cuenta con cierre confirmado', () => {
  const { snap } = capture();
  const lote = { id: 'L1', peseSeco: 10, estado: 'completado', forecastSnapshot: snap };
  assert.equal(F.evaluateForecast(lote, []).status, 'pendiente');
  const ok = F.evaluateForecast({ ...lote, outcome: { status: 'completed-zero-yield', verified: true } }, []);
  assert.equal(ok.status, 'evaluado');
  assert.equal(ok.actualEB, 0);
});

test('la evaluación prospectiva exige emisión registrada antes del primer resultado', () => {
  const { snap } = capture();
  const lot = { id:'z', estado:'closed', dryWeightKg:1, forecastSnapshot:snap,
    outcome:{status:'completed-zero-yield', verified:true} };
  const now = Date.UTC(2026, 10, 20);
  const strict = {now, asOf:now};
  const retro = F.evaluateForecast(lot, [], {now});
  assert.equal(retro.status, 'evaluado');
  assert.equal(retro.prospectiveEligible, false);
  assert.equal(F.evaluateForecast(lot, [], strict).reason, 'unknown-chronology');
  assert.equal(F.evaluateForecast(lot, [], {now:0}).reason, 'future-forecast');
  const complete = {...lot, forecastRecordedAt:snap.capturedAt,
    firstOutcomeAt:'2026-11-15T00:00:00Z', outcomeAvailableAt:'2026-11-16T00:00:00Z'};
  const forged = {...complete, verified:true, chronologyVerified:true, prospectiveEligible:true};
  const declared = F.evaluateForecast(forged, [], {now});
  assert.equal(declared.status, 'evaluado');
  assert.equal(declared.prospectiveEligible, false);
  assert.equal(declared.chronologyReason, 'unverified-chronology');
  for (const verifyChronology of [undefined, true, () => false, () => 'true', async () => true,
    () => { throw new Error('registro inaccesible'); }]) {
    const result = F.evaluateForecast(forged, [], {...strict, verifyChronology});
    assert.equal(result.reason, 'unverified-chronology');
    assert.equal(result.errorAbs, null);
    assert.equal(result.prospectiveEligible, false);
  }
  const record = {loteId:lot.id, forecast:snap, actualEB:0, forecastRecordedAt:snap.capturedAt,
    firstOutcomeAt:complete.firstOutcomeAt, outcomeAvailableAt:complete.outcomeAvailableAt};
  const trusted = {...strict, verifyChronology: claim => JSON.stringify(claim) === JSON.stringify(record)};
  assert.equal(F.evaluateForecast(complete, [], trusted).prospectiveEligible, true);
  for (const change of [{id:'other'}, {forecastSnapshot:{...snap, modelVersion:'changed'}},
    {firstOutcomeAt:'2026-11-15T00:00:01Z'}]) {
    assert.equal(F.evaluateForecast({...complete, ...change}, [], trusted).reason, 'unverified-chronology');
  }
  assert.equal(F.evaluateForecast({...complete, firstOutcomeAt:snap.capturedAt}, [], strict).reason, 'invalid-chronology');
  assert.equal(F.evaluateForecast(complete, [], {...strict, asOf:Date.parse(snap.capturedAt)}).reason, 'future-outcome');
});

test('un pronóstico ausente o corrupto nunca se convierte en un acierto de cero',()=>{
  const {snap}=capture();
  const zero={central:0,low:0,high:0};
  const evaluate=shown=>F.evaluateForecast({id:'z',estado:'closed',dryWeightKg:1,
    forecastSnapshot:{...snap,shown},outcome:{status:'completed-zero-yield',verified:true}},[],{now:Date.UTC(2027,0,1)});
  for(const shown of [undefined,{central:null,low:null,high:null},{...zero,central:null,value:0},
    {...zero,low:''},{...zero,high:Infinity},{...zero,low:1}]){
    assert.equal(capture(BASE,{forecast:shown}).snap,null);
    const result=evaluate(shown);
    assert.equal(result.reason,'invalid-forecast');
    assert.equal(result.errorAbs,null);
    assert.equal(result.inBand,null);
  }
  assert.deepEqual(capture(BASE,{forecast:zero}).snap.shown,zero);
  assert.equal(evaluate(zero).errorAbs,0);
  assert.equal(evaluate(zero).inBand,true);
});

test('una etiqueta de pesaje sin masa válida no acredita una medición', () => {
  for (const peseSeco of [null, undefined, ' ', false, true, 0, -1, Infinity]) {
    const status = F.measurementStatus({ peseSeco, dryWeightProvenance:'weighed-moisture-measured' });
    const step = status.steps.find(s => s.code === 'dry-mass');
    assert.equal(step.done, false);
    assert.match(step.detail, /Sin dato/);
  }
  assert.equal(capture(BASE, { analysis:{ eb:null } }).snap.rawModelEB, null);
  assert.equal(capture(BASE, { analysis:{ eb:0 } }).snap.rawModelEB, 0);
});
