'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {auditQuality} = require('./ingredient-provenance.js');
const {auditImport} = require('./scripts/audit-import.cjs');
const {INGS} = require('./substrate-catalog.js');
const asOf = '2026-12-30';
const row = () => ({ id:'a', cost:0, cn:10, n:2, c:20, provenance:{
  version:1, sources:{s:{label:'Ejemplo',type:'measurement',observedAt:'2026-12-01'}},
  claims:[{fields:['n'],sourceIds:['s'],method:'measured',verifiedAt:'2026-12-02'}]
}});

test('catálogo real sin errores estructurales, fuentes adicionales separadas de las afirmaciones',()=>{
  const {issues,items,counts} = auditQuality(INGS,new Date(asOf));
  assert.deepEqual(issues.filter(i => i.code !== 'orphan-source'),[]);
  assert.equal(Object.values(counts).reduce((a,b)=>a+b,0), items.length*4);
});

test('vigencia documental, ausencias y revisiones se distinguen sin inventar autor ni completar ceros',()=>{
  const g = row();
  g.c = null;
  const {counts,reviews,items} = auditQuality([g],new Date(asOf));
  assert.deepEqual(counts,{fresh:1,stale:0,unreferenced:2,undated:0,invalid:1});
  assert.equal(reviews[0].verifiedBy,null);
  assert.equal(items[0].fields.cost.value,0);
  assert.equal(items[0].fields.c.value,null);
  assert.equal(auditQuality([g],new Date('2027-06-03')).counts.stale,1);
});

test('referencias, fechas, duplicados, contradicciones y estimaciones se diagnostican por insumo',()=>{
  for (const [code,modify] of [
    ['missing-source',(g,c)=>c.sourceIds=['no-existe']],
    ['orphan-source',g=>g.provenance.claims=[]],
    ['duplicate-id',(g,c)=>c.sourceIds.push('s')],
    ['conflict',(g,c)=>g.provenance.claims.push(c)],
    ['conflict',(g,c)=>c.values={n:99}],
    ['invalid-date',(g,c)=>c.verifiedAt='2026-11-01'],
    ['invalid-date',(g,c)=>c.verifiedAt='2027-01-01'],
    ['ambiguous-unit',g=>g.units={cost:'$'}],
    ['unsupported-measurement',g=>g.compositionStatus='estimated'],
    ['unsupported-measurement',g=>g.provenance.sources.s.type='literature']
  ]) {
    const g = row();
    modify(g,g.provenance.claims[0]);
    assert.ok(auditQuality([g],new Date(asOf)).issues.some(i=>i.code===code && i.id==='a'),code);
  }
  assert.ok(auditQuality([row(),row()],new Date(asOf)).issues.some(i=>i.code==='duplicate-id'));
});

test('importación detecta cambios de evidencia, conversiones a cero y pérdida histórica sin reescribir',()=>{
  const g = row();
  g.n = null;
  const before = {catalog:[g],lotes:[{id:'L',recipeRef:{catalogReview:{items:[]}},forecastSnapshot:{version:1}}]};
  const after = structuredClone(before);
  delete after.catalog[0].provenance;
  after.catalog[0].n = 0;
  delete after.lotes[0].recipeRef.catalogReview;
  after.lotes[0].forecastSnapshot.version++;
  const copy = structuredClone(after);
  assert.deepEqual(auditImport(before,after,asOf).issues.map(i=>i.code),
    ['provenance-changed','missing-to-zero','history-changed','history-changed']);
  assert.deepEqual(after,copy);
});

test('importación conserva registros antiguos sin instantáneas y detecta cortes incompletos',()=>{
  const before = {lotes:[{id:'L',estado:'abierto'}]};
  assert.deepEqual(auditImport(before,{lotes:[{id:'L',estado:'cerrado'}]},asOf).issues,[]);
  assert.equal(auditImport(before,{lotes:[]},asOf).issues[0].code,'missing-record');
  assert.equal(auditImport(before,{lotes:[...before.lotes,...before.lotes]},asOf).issues[0].code,'duplicate-id');
  assert.throws(()=>auditImport(before,{},asOf),/Falta/);
  assert.throws(()=>auditImport(before,before,'2026-04-31'),/fecha/);
});

test('compara respaldos descargados con lotes numéricos y protege fechas previas',()=>{
  const old = {id:2,forecastRecordedAt:'2026-01-01T00:00:00Z'};
  const backup = {data:{collections:{sdp_bit_lotes:[old]}}};
  assert.deepEqual(auditImport(backup,{bitLotes:[old]},asOf).issues,[]);
  assert.equal(auditImport(backup,{lotes:[{id:2}]},asOf).issues[0].field,'forecastRecordedAt');
});
