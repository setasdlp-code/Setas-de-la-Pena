'use strict';
// Castigo por N excesivo: sobre-suplementar nunca debe suavizarlo (eb-heuristic-4).
const test = require('node:test');
const assert = require('node:assert/strict');
const { analyze } = require('./substrate-analysis.js');

const sp = { t: { name: 'T', cn_optimal: { min: 25, max: 50, ideal: 35 }, n_optimal: { min: 0.8, max: 1.5, ideal: 1.2 }, eb_baseline: 80, eb_optimal: 130, supplementation_max: 20, spawn_rate: 8 } };
const ing = (id, role, n, cn) => ({ id, name: id, role, n, c: n * cn, cn, ph: 6.5, dig: 7, cra: 3, moisture: 10, cost: 1000, cs: ['t'] });
// Base rica en N (no es suplemento) y suplemento con el mismo N: la mezcla tiene
// el mismo N medio, pero solo una supera el tope de suplementación.
const ings = [ing('base_rica', 'base_carbono', 2.2, 20), ing('supp', 'suplemento_n', 2.2, 20), ing('yeso', 'aditivo_estructura', 0, 0)];

test('N excesivo: la receta sobre-suplementada no sale con menos castigo', () => {
  const sinExceso = analyze([{ id: 'base_rica', p: 90 }, { id: 'supp', p: 10 }], 't', ings, sp);
  const conExceso = analyze([{ id: 'base_rica', p: 60 }, { id: 'supp', p: 40 }], 't', ings, sp);
  assert.ok(Math.abs(sinExceso.avgN - conExceso.avgN) < 1e-9, 'mismo N medio');
  assert.ok(conExceso.suppEffectiveP > sp.t.supplementation_max);
  assert.ok(conExceso.eb <= sinExceso.eb + 1e-9, `${conExceso.eb} > ${sinExceso.eb}`);
  assert.equal(sinExceso.trichoderma, true);
  assert.equal(conExceso.trichoderma, false, 'con exceso de suplemento la ruta es autoclave obligatoria');
});
