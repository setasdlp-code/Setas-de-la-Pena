'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateMargin } = require('./formulation-margin.js');

const lot = Object.freeze({
  batchCost: 9000, dryKg: 10, eb: 80, band: Object.freeze({ low: 50, high: 120 }),
  salePrice: '1500', extraCosts: Object.freeze({ energy: '500', labor: 700, other: 100 }),
});
const unknown = { totalCost: null, breakEven: null, margin: null, lowMargin: null, highMargin: null };

test('proyecta COP por lote y equilibrio por kg fresco con la EB explícita', () => {
  assert.deepEqual(evaluateMargin(lot), {
    totalCost: 10300, breakEven: 1288, margin: 1700, lowMargin: -2800, highMargin: 7700,
  });
  assert.equal(globalThis.SetasFormulationMargin.evaluateMargin, evaluateMargin);
});

test('redondea solo al final y conserva ceros explícitos', () => {
  assert.deepEqual(evaluateMargin({ ...lot, batchCost: 0, extraCosts: {}, salePrice: 0 }),
    { totalCost: 0, breakEven: 0, margin: 0, lowMargin: 0, highMargin: 0 });
  assert.deepEqual(evaluateMargin({ batchCost: 2.4, eb: 0, dryKg: 2, salePrice: 10 }),
    { ...unknown, totalCost: 2, margin: -2 });
  assert.equal(evaluateMargin({ batchCost: 2.4, eb: 75, dryKg: 1, salePrice: 1 }).margin, -2);
});

test('sin precios ni masa válida conserva únicamente resultados calculables', () => {
  assert.deepEqual(evaluateMargin(), unknown);
  for (const value of ['', '  ', null, undefined, false, [], -1, Infinity, NaN, 'abc']) {
    assert.deepEqual(evaluateMargin({ ...lot, batchCost: value }), unknown);
    assert.deepEqual(evaluateMargin({ ...lot, extraCosts: { labor: value } }), unknown);
    assert.deepEqual(evaluateMargin({ ...lot, salePrice: value }),
      { ...unknown, totalCost: 10300, breakEven: 1288 });
  }
  assert.deepEqual(evaluateMargin({ ...lot, dryKg: 0 }), { ...unknown, totalCost: 10300 });
});

test('una banda incompleta, invertida o incoherente no afecta el escenario central', () => {
  for (const band of [null, { low: 50 }, { low: -1, high: 90 }, { low: 90, high: 70 }, { low: 90, high: 100 }]) {
    assert.deepEqual(evaluateMargin({ ...lot, band }),
      { ...unknown, totalCost: 10300, breakEven: 1288, margin: 1700 });
  }
  assert.equal(evaluateMargin({ ...lot, band: { low: 0, high: 80 } }).lowMargin, -10300);
});
