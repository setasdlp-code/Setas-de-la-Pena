'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { summarizeRows } = require('./perito-literature-benchmark');

// Pares numéricos sintéticos. No se ejecuta el modelo ni se leen mediciones.
function row(study, reported, predicted, radius = 1) {
  const error = Math.abs(predicted - reported);
  return { study, reported, predicted, error, inBand: error <= radius,
    band: { low: predicted - radius, high: predicted + radius } };
}
const summarize = rows => summarizeRows({ rows, unevaluable: [] });

test('sin casos no hay estimación y un acierto único no da pares ni contraste entre estudios', () => {
  const empty = summarize([]);
  for (const key of ['meanSignedErrorEB', 'meanAbsErrorEB', 'maxAbsErrorEB',
    'meanAbsErrorByStudyEB', 'meanBandWidthEB']) assert.equal(empty[key], null, key);
  const one = summarize([row('A', 0, 0, 0)]);
  assert.equal(one.meanAbsErrorEB, 0);
  assert.equal(one.meanBandWidthEB, 0);
  assert.equal(one.order.fraction, null);
  assert.equal(one.leaveOneStudyOut[0].deltaEB, null);
});

test('errores opuestos cancelan el sesgo y ampliar la banda cambia solo ancho y cobertura', () => {
  const sample = radius => summarize([row('A', 10, 14, radius), row('A', 20, 16, radius)]);
  const narrow = sample(1);
  const wide = sample(4);
  for (const s of [narrow, wide]) {
    assert.equal(s.meanSignedErrorEB, 0);
    assert.equal(s.meanAbsErrorEB, 4);
    assert.equal(s.order.fraction, 1);
  }
  assert.deepEqual([narrow.meanBandWidthEB, narrow.inBand], [2, 0]);
  assert.deepEqual([wide.meanBandWidthEB, wide.inBand], [8, 2]);
});

test('replicar el estudio preciso diluye el error por caso pero conserva la influencia por estudio', () => {
  const precise = row('A', 1, 1);
  const extreme = row('B', 1, 1025);
  const pair = summarize([precise, extreme]);
  const many = summarize([...Array(127).fill(precise), extreme]);
  assert.equal(pair.meanAbsErrorEB, 512);
  assert.equal(many.meanAbsErrorEB, 8);
  assert.equal(many.meanAbsErrorByStudyEB, 512);
  assert.equal(many.maxAbsErrorEB, 1024);
  assert.deepEqual(many.leaveOneStudyOut, pair.leaveOneStudyOut);
});

test('cambiar escala y origen conserva el orden y escala los errores y anchos', () => {
  for (const k of [0.125, 1, 1024]) {
    const rows = [[1, 3], [2, 2], [3, 4]].map(([x, y]) => row('A', 5 + k*x, 5 + k*y, k));
    for (const sample of [rows, [...rows].reverse()]) {
      const s = summarize(sample);
      assert.deepEqual(s.order, { pairs: 3, agree: 2, fraction: 2/3 });
      assert.equal(s.meanSignedErrorEB, k);
      assert.equal(s.meanAbsErrorEB, k);
      assert.equal(s.maxAbsErrorEB, 2*k);
      assert.equal(s.meanBandWidthEB, 2*k);
    }
  }
});
