'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { evaluateSensitivity } = require('./formulation-sensitivity.js');
const { INGS, SPP } = require('./substrate-catalog.js');
const input = { sKey:'p_ostreatus_gris', ingredients:INGS, spp:SPP,
  recipe:[{id:'paja_trigo',p:80},{id:'salvado_trigo',p:20}] };

test('la sensibilidad de una propuesta es reproducible y conserva el estado', () => {
  const snapshot = JSON.stringify(input);
  const r = evaluateSensitivity(input);
  assert.ok(r.samples > 0);
  assert.ok(r.eb.p10 <= r.eb.p50 && r.eb.p50 <= r.eb.p90);
  assert.deepEqual(evaluateSensitivity(input),r);
  assert.equal(JSON.stringify(input),snapshot);
});

test('sin propuesta, especie o catálogo completo no se afirma robustez', () => {
  for(const change of [{recipe:[]},{sKey:'desconocida'},{ingredients:INGS.filter(i=>i.id!=='paja_trigo')}])
    assert.equal(evaluateSensitivity({...input,...change}),null);
});
