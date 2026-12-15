'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildRehearsal, compareDrafts } = require('./perito-workbench-core.js');

function fixture() {
  const common = {
    context: 'demo', model: 'v1', stockMode: 'catalog', costSource: 'catalog',
    pending: ['demo'], history: ['PRIVATE-history'], name: 'PRIVATE-name',
  };
  return {
    build: 'demo-1', at: '2026-01-01T00:00:00Z', token: 'PRIVATE-token',
    a: { ...common, score: 50, criticals: 2, cost: 10,
      rows: [{ id: 'PRIVATE-X', p: 100, photo: 'PRIVATE-photo' }] },
    b: { ...common, score: 55, criticals: 1, cost: 12,
      rows: [{ id: 'PRIVATE-Y', p: 40 }, { id: 'PRIVATE-X', p: 60 }] },
  };
}

test('el ensayo sintético se reproduce salvo la hora y conserva las referencias anónimas', () => {
  const input = fixture();
  const report = buildRehearsal(input);
  assert.deepEqual(input, fixture());
  assert.equal(report.schema, 'setas.rehearsal.v1');
  assert.equal(report.synthetic, true);
  assert.equal(report.build, input.build);
  assert.equal(report.at, input.at);
  assert.doesNotMatch(JSON.stringify(report), /PRIVATE/);
  assert.equal(report.a.rows[0].id, report.b.rows[1].id);
  assert.notEqual(report.b.rows[0].id, report.b.rows[1].id);
  assert.deepEqual(report.b.rows.map(row => row.p), [40, 60]);
  assert.deepEqual(report.comparison, {
    comparable: true, scoreDelta: 5, criticalDelta: -1, costDelta: 2,
  });
  const at = '2026-01-02T00:00:00Z';
  assert.deepEqual(buildRehearsal({ ...fixture(), at }), { ...report, at });
});

test('la comparación exige contexto y modelo comunes y costos con la misma procedencia', () => {
  const { a, b } = fixture();
  for (const change of [{ context: '' }, { context: 'other' }, { model: '' }, { model: 'v2' }]) {
    assert.deepEqual(compareDrafts(a, { ...b, ...change }), {
      comparable: false, scoreDelta: null, criticalDelta: null, costDelta: null,
    });
  }
  for (const change of [{ cost: null }, { costSource: 'other' }]) {
    assert.deepEqual(compareDrafts(a, { ...b, ...change }), {
      comparable: true, scoreDelta: 5, criticalDelta: -1, costDelta: null,
    });
  }
});

test('generar el informe no accede al almacenamiento del navegador', t => {
  const accesses = [];
  for (const key of ['localStorage', 'sessionStorage', 'indexedDB']) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, get() { accesses.push(key); } });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  buildRehearsal(fixture());
  assert.deepEqual(accesses, []);
});

test('identidad, inversión y ceros conservan sus significados',()=>{
  const {a,b}=fixture();
  a.cost=0;
  const same=compareDrafts(a,a),forward=compareDrafts(a,b),back=compareDrafts(b,a);
  for(const key of ['scoreDelta','criticalDelta','costDelta']){
    assert.equal(same[key],0);
    assert.equal(forward[key],-back[key]);
  }
  assert.equal(forward.costDelta,12);
});
