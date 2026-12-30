'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const LP = require('./launch-plan.js');

const form = { codigo: 'SDP-260913-ERY-R01', especie: 'Seta de Cardo', especieCientifico: 'Pleurotus eryngii', cepa: '', fechaMezcla: '2026-09-13', fechaInoculacion: '2026-09-13', numBolsas: 3, pesoHumedo: 1.5, humedad: 65, sala: 'martha_01', operador: 'Op', notas: '' };
const plan = { allocations: [{ ingredientId: 'paja_trigo', lotId: 'L1', quantity: 1.2, unidad: 'kg' }], shortfalls: [] };

test('buildLoteRecords produce el lote de Bitácora con trazabilidad de lotes de insumo', () => {
  const { lote, bolsas } = LP.buildLoteRecords({
    form, plan, analysis: { cn: 30.04, eb: 81.6, cost: 5123.4, dynSpawn: 6 }, treatmentName: 'Esterilización en Autoclave',
    recipe: [{ id: 'paja_trigo', p: 100 }], sKey: 'p_eryngii', recipeName: 'Prueba', score: 77, now: 1_700_000_000_000,
  });
  assert.equal(lote.id, 'BIT_1700000000000');
  assert.equal(lote.codigo, form.codigo);
  assert.equal(lote.numBolsas, 3);
  assert.equal(lote.peseSeco, 1.575);          // 3 × 1.5 × (1 − 0.65)
  assert.equal(lote.tratamiento, 'Esterilización en Autoclave');
  assert.equal(lote.estado, 'incubacion');
  assert.equal(lote.veredicto, '');
  assert.deepEqual(lote.ingredientLots, plan.allocations);
  assert.notEqual(lote.ingredientLots, plan.allocations);
  assert.equal(lote.recipeRef.sKey, 'p_eryngii');
  assert.equal(bolsas.length, 3);
  assert.ok(bolsas.every(b => b.loteId === lote.id && b.estado === 'sana' && b.pesoInicial === 1.5));
  assert.equal(new Set(bolsas.map(b => b.id)).size, 3);
});

test('la revisión conserva los datos de la receta planificada aunque cambie el catálogo',()=>{
  const g={id:'test',cost:10,provenance:{version:1,sources:{s:{label:'Fuente original'}},
    claims:[{fields:['cost'],sourceIds:['s'],verifiedAt:'2026-01-01',method:'estimated'}]}};
  const preparation={recipe:[{id:'test',p:100}],speciesKey:'A',target:{bags:1,kgPerBag:1,moisturePct:40},spawn:{pct:0,kg:0},totals:{dryKg:0.6}};
  const input={form,plan:{...plan,preparation},recipe:[{id:'otra',p:100}],now:Date.parse('2026-01-02')};
  const {lote}=LP.buildLoteRecords({...input,catalog:[g]});
  g.cost=20;
  g.provenance.sources.s.label='Nueva fuente';
  const review=JSON.parse(JSON.stringify(lote)).recipeRef.catalogReview;
  assert.equal(review.asOf,'2026-01-02');
  assert.equal(review.items[0].id,'test');
  assert.equal(review.items[0].fields.cost.value,10);
  assert.equal(review.items[0].fields.cost.method,'estimated');
  assert.deepEqual(review.items[0].fields.cost.labels,['Fuente original']);
  assert.equal(LP.buildLoteRecords(input).lote.recipeRef.catalogReview,undefined);
});
