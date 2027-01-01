'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { assessReadiness } = require('./perito-readiness.js');
const snapshot = () => ({ inputRevision: 1, species: { key: 'p_ostreatus_gris' }, recipe: [{id:'base',p:100}], batch: {wetKg:10,targetMoisturePct:60}, inventory: {available:true,stockKgById:{base:10}}, ingredientMoistureById:{base:20}, ingredients:[{id:'base',name:'Base'}], processCapabilities:null, approval:null });
const model = {dimensions:{safety:{status:'approved'}},confidence:'low'};
const check=(result,id)=>result.checks.find(c=>c.id===id);
test('favorable model never substitutes for process verification or human approval',()=>{
 const result=assessReadiness(snapshot(),model,null);
 assert.equal(result.status,'verify');
 assert.equal(check(result,'process').status,'unknown');
 assert.equal(check(result,'approval').status,'unknown');
 assert.equal(check(result,'stock').status,'ready');
});
test('quantity shortage uses wet/dry conversion and responds to batch size',()=>{
 const input=snapshot(); input.batch.wetKg=30;
 const result=assessReadiness(input,model,null);
 assert.equal(result.status,'blocked');
 assert.equal(check(result,'stock').status,'blocked');
 assert.equal(result.stock.limiting[0].requiredWetKg,15);
 assert.equal(result.stock.limiting[0].missingWetKg,5);
 assert.equal(assessReadiness(snapshot(),model,null).stock.limiting.length,0);
});
test('missing moisture, inventory, or batch remains unknown, never zero or sufficient',()=>{
 for(const change of [s=>s.ingredientMoistureById.base=null,s=>s.batch.wetKg=null,s=>s.inventory.available=false,s=>s.batch.targetMoisturePct=null]){
  const input=snapshot();change(input);
  const result=assessReadiness(input,model,null);
  assert.equal(check(result,'stock').status,'unknown');
  assert.equal(result.stock,null);
 }
});
test('composition rejects invalid totals, duplicates and unknown ingredients',()=>{
 for(const recipe of [[{id:'base',p:90}],[{id:'base',p:50},{id:'base',p:50}],[{id:'absent',p:100}],[{id:'base',p:NaN}]]){
  const input=snapshot();input.recipe=recipe;
  assert.equal(check(assessReadiness(input,model,null),'composition').status,'blocked');
 }
});
test('readiness uses the same balance boundary as the Formulador and native API',()=>{
 const balance=require('./mass-balance.js');
 for(const pct of [99.49,99.5-1e-10,99.5,99.5+1e-10,99.8,100.2,100.5-1e-10,100.5,100.5+1e-10,100.51]){
  const input=snapshot();input.recipe[0].p=pct;
  assert.equal(check(assessReadiness(input,model,null),'composition').status,
    balance.isMassBalancedTotal(pct)?'ready':'blocked');
 }
});
test('evidence distinguishes comparable history from extrapolation',()=>{
 assert.equal(check(assessReadiness(snapshot(),model,{n:3,matched:false}),'evidence').status,'unknown');
 assert.equal(check(assessReadiness(snapshot(),model,{n:3,matched:true}),'evidence').status,'ready');
});
test('assessment is deterministic, preserves inputs and identifies evaluated revision',()=>{
 const input=snapshot();const before=JSON.stringify(input);
 const result=assessReadiness(input,model,null);
 assert.equal(result.inputRevision,1);
 assert.deepEqual(result,assessReadiness(input,model,null));
 assert.equal(JSON.stringify(input),before);
});

test('composición distingue errores de filas de una desviación del total',()=>{
  const detail=recipe=>check(assessReadiness({...snapshot(),recipe},model,null),'composition').detail;
  assert.match(detail([]),/Añade/);
  assert.match(detail([{id:'base',p:50},{id:'base',p:50}]),/repetidas/);
  assert.match(detail([{id:'otro',p:100}]),/fila 1/);
  assert.match(detail([{id:'base',p:0}]),/mayor que cero para Base/);
  assert.equal(detail([{id:'base',p:99.49}]),require('./mass-balance.js').describeBalance(99.49));
});

test('humedad vacía o booleana no verifica cobertura',()=>{
 for(const value of [' ',false,[],[0]]){
  const input=snapshot();
  input.ingredientMoistureById.base=value;
  assert.equal(check(assessReadiness(input,model,null),'stock').status,'unknown');
 }
});

test('solo un porcentaje inválido identificable apunta a una fila',()=>{
 const input=snapshot();
 input.recipe[0].p=0;
 const composition=()=>check(assessReadiness(input,model,null),'composition');
 assert.equal(composition().ingredientId,'base');
 input.recipe.push({...input.recipe[0]});
 assert.equal(composition().ingredientId,undefined);
});

test('una fila en cero prevalece sobre el total, incluso si está fijada o cambia de posición',()=>{
 const input=snapshot();
 input.ingredients.push({id:'otro',name:'Otro'});
 input.recipe.push({id:'otro',p:0});
 const composition=()=>check(assessReadiness(input,model,null),'composition');
 assert.equal(composition().status,'blocked');
 assert.equal(composition().ingredientId,'otro');
 assert.equal(composition().actionLabel,'Corregir porcentaje');
 input.recipe.reverse();
 input.lockedIds=['otro'];
 const before=structuredClone(input);
 assert.equal(composition().ingredientId,'otro');
 assert.match(composition().detail,/Desbloquear.*Otro/);
 assert.deepEqual(input,before);
});

test('un balance de formulación aceptable puede requerir ajuste para preparar',()=>{
 const input=snapshot();
 input.recipe[0].p=99.8;
 input.preparation=null;
 input.preparationBalanceError='La receta debe cerrar al 100% ±0,15%.';
 const result=assessReadiness(input,model,null);
 assert.equal(check(result,'composition').status,'ready');
 assert.equal(check(result,'preparation').status,'blocked');
 assert.equal(check(result,'preparation').action,'recipe');
 assert.match(check(result,'preparation').detail,/±0,15/);
 assert.equal(result.stock,null);
});
