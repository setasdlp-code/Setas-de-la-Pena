'use strict';
// Medición del Perito por lote: masa seca pesada, rendimiento cero confirmado y
// censo A–E. Todos los datos son sintéticos.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const B = require('./bitacora-model.js');
const F = require('./eb-forecast-record.js');
const { buildReport, print } = require('./perito-lot-report.js');
const corpus = require('./build-ground-truth-corpus.js');
const H = require('./historical-calibration.js');

const at = '2026-01-05T10:00:00.000Z';
const forecast = { schema: F.SCHEMA, capturedAt: at, modelVersion: 'm1', sKey: 'shiitake', recipe: [{ id: 'a', p: 100 }], shown: { central: 54, low: 30, high: 70 } };
const lote = (over = {}) => ({ id: 'L1', codigo: 'SDP-SINTETICO', estado: 'incubacion', peseSeco: 24, dryWeightProvenance: 'planned-calculated',
  forecastSnapshot: forecast, recipeRef: { sKey: 'shiitake', recipe: [{ id: 'a', p: 100 }] }, ...over });
const harvest = [{ id: 'c1', loteId: 'L1', pesoFresco: 9000 }, { id: 'c2', loteId: 'L1', pesoFresco: 3000 }];
const rows = [{ ingredientId: 'pellet', name: 'Pellets', kg: '20', moisturePct: 10, moistureMeasured: true }, { ingredientId: 'salvado', name: 'Salvado', kg: 5, moisturePct: '20', moistureMeasured: false }];

test('la masa seca pesada sustituye a la planeada y conserva procedencia', () => {
  const r = B.recordDryMass(lote(), { rows, at });
  assert.equal(r.fields.peseSeco, 22);
  assert.equal(r.fields.masaSecaRegistro.plannedDryKg, 24);
  assert.equal(r.fields.dryWeightProvenance, 'weighed-moisture-assumed');
  assert.equal(B.recordDryMass(lote(), { rows: rows.map(x => ({ ...x, moistureMeasured: true })), at }).fields.dryWeightProvenance, 'weighed-moisture-measured');
});

test('corregir los pesos conserva el registro anterior y la masa planeada original', () => {
  const first = { ...lote(), ...B.recordDryMass(lote(), { rows, at }).fields };
  const second = B.recordDryMass(first, { rows: [{ ...rows[0], kg: 10 }], at, hasHarvests: true }).fields.masaSecaRegistro;
  assert.equal(second.plannedDryKg, 24);
  assert.equal(second.previous.length, 1);
  assert.equal(second.previous[0].dryKg, 22);
  assert.equal(second.afterFirstHarvest, true);
});

test('un peso o una humedad vacíos no se leen como cero', () => {
  for (const bad of [{ kg: '' }, { moisturePct: '' }, { kg: -1 }, { moisturePct: 100 }]) {
    assert.equal(B.recordDryMass(lote(), { rows: [{ ...rows[0], ...bad }], at }).ok, false);
  }
  assert.equal(B.recordDryMass(lote(), { rows: [], at }).ok, false);
  assert.equal(B.recordDryMass(lote(), { rows: [{ ...rows[0], kg: 0 }], at }).ok, false);
});

test('el cero exige motivo, ausencia de cosechas y cierre', () => {
  assert.equal(B.confirmZeroYield({ motivo: ' ', at }).ok, false);
  assert.equal(B.confirmZeroYield({ motivo: 'x', at, hasHarvests: true }).ok, false);
  const { outcome } = B.confirmZeroYield({ motivo: 'contaminación', at }).fields;
  assert.equal(F.measurementStatus(lote({ estado: 'cerrado' }), []).category, 'C');
  assert.equal(F.measurementStatus(lote({ estado: 'cerrado' }), []).canConfirmZero, true);
  assert.equal(F.measurementStatus(lote(), []).canConfirmZero, false);
  const zero = F.measurementStatus(lote({ estado: 'cerrado', outcome }), []);
  assert.equal(zero.category, 'D');
  assert.equal(zero.signedError, 54);
  const conflict = F.measurementStatus(lote({ estado: 'cerrado', outcome }), harvest);
  assert.equal(conflict.category, 'C');
  assert.equal(conflict.zeroConflict, true);
  // El lote en cero entra al archivo de validación: antes desaparecía.
  const fixture = corpus.evaluateLots(H.bitacoraObservations([lote({ estado: 'cerrado', outcome })], [])).fixtures[0];
  assert.equal(fixture.ebReal, 0);
});

test('cada lote cae en una sola categoría y el censo cuadra', () => {
  const lotes = [lote({ id: 'A', forecastSnapshot: null, estado: 'cerrado' }), lote({ id: 'B1' }), lote({ id: 'B2', estado: 'descartado' }),
    lote({ id: 'C', estado: 'cerrado', peseSeco: 0 }), lote({ id: 'L1', estado: 'cerrado' })];
  const r = buildReport({ lotes, cosechas: harvest });
  assert.deepEqual(r.census, { A: 1, B: 2, C: 1, D: 1, E: 0 });
  assert.equal(r.lots[2].reason, 'descartado');
  assert.equal(r.lots[4].actualEB, 50);
  assert.equal(r.retrospective.meanSignedError, 4);
  assert.equal(r.prospective.meanAbsError, null);
  assert.match(print(r), /Prospectivo \(E\): sin datos/);
  assert.match(print(r), /procedencia: planned-calculated/);
  assert.throws(() => buildReport({ lotes: [lote(), lote()], cosechas: [] }), /duplicados/);
});

test('un lote abierto muestra acumulado, nunca resultado final', () => {
  const [l] = buildReport({ lotes: [lote()], cosechas: harvest }).lots;
  assert.equal(l.actualEB, null);
  assert.equal(l.partialEB, 50);
  assert.equal(l.signedError, null);
});
