'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const bridge = fs.readFileSync(path.join(ROOT,'recetario-model-bridge.js'),'utf8');
const remote = fs.readFileSync(path.join(ROOT,'recetario-firestore-snapshot.js'),'utf8');
const monitor = fs.readFileSync(path.join(ROOT,'firebase/error-monitor.js'),'utf8');

test('runtime loads local and Firestore Recetario snapshot bridges',()=>{
  assert.match(monitor,/recetario-model-bridge\.js/);
  assert.match(monitor,/recetario-firestore-snapshot\.js/);
});

test('new saved recipes persist a versioned immutable model snapshot',()=>{
  assert.match(bridge,/modelVersion:\s*MODEL_VERSION/);
  assert.match(bridge,/dimensions:\s*model\.dimensions/);
  assert.match(bridge,/uncertainty:\s*model\.uncertainty/);
  assert.match(bridge,/provenance:\s*model\.provenance/);
  assert.match(bridge,/stockContext:/);
  assert.match(bridge,/historyCalibration:/);
  assert.match(bridge,/modelSnapshot:/);
});

test('legacy recipes remain visible without inventing model confidence',()=>{
  assert.match(bridge,/receta legacy/);
  assert.match(bridge,/volver a guardar para crear snapshot trazable/);
});

test('Recetario renders viability EB confidence real error and comparable count',()=>{
  assert.match(bridge,/Viabilidad/);
  assert.match(bridge,/eb\.low/);
  assert.match(bridge,/Confianza/);
  assert.match(bridge,/Comparables/);
  assert.match(bridge,/EB real/);
  assert.match(bridge,/error .*pp/);
});

test('Firestore saveReceta receives matching snapshot only for the same recipe signature',()=>{
  assert.match(remote,/SetasDB/);
  assert.match(remote,/saveReceta/);
  assert.match(remote,/sig\(recipe\) === snap\.recipeSignature/);
  assert.match(remote,/modelSnapshot/);
});

test('Firestore exige la misma especie y receta y respeta la instantánea original', () => {
  const snap = { speciesKey:'A', recipeSignature:'x:100.00' };
  const ctx = { SetasDB:{ saveReceta:p=>p }, __setasLastPeritoSnapshot:snap };
  require('node:vm').runInNewContext(remote,ctx);
  const save = (sKey, pct=100, extra={}) => ctx.SetasDB.saveReceta({sKey,ingredientes:[{id:'x',pct}],...extra});
  assert.equal(save('B').modelSnapshot,undefined);
  assert.equal(save(undefined).modelSnapshot,undefined);
  assert.equal(save('A',99).modelSnapshot,undefined);
  const original = { version:1 };
  assert.equal(save('A',100,{modelSnapshot:original}).modelSnapshot,original);
  const saved = save('A');
  snap.speciesKey = null;
  assert.equal(saved.modelSnapshot.speciesKey,'A');
  assert.equal(save('A').modelSnapshot,undefined);
});

test('el guardado local tampoco asigna el pronóstico de una especie distinta o desconocida', () => {
  const handlers = {};
  class Storage { getItem(){return JSON.stringify(this.rows || []);} setItem(key,value){ this.rows = JSON.parse(value); } }
  const store = new Storage();
  const ctx = { Storage, window:{addEventListener:(name,fn)=>{handlers[name]=fn;}},
    document:{body:{textContent:''},getElementById:()=>null},MutationObserver:class { observe(){} },
    setTimeout(){},requestAnimationFrame(){} };
  require('node:vm').runInNewContext(bridge,ctx);
  const recipe = [{id:'x',p:100}];
  let id = 0;
  const save = name => {
    handlers['setas-perito-model']({detail:{recipe,baseline:{},an:{sp:{name}}}});
    store.setItem('setas_v6',JSON.stringify([{id:++id,recipe,sKey:'shiitake'}]));
    return store.rows[0].modelSnapshot;
  };
  assert.equal(save('Orellana Gris'),undefined);
  assert.equal(save('Sin identificar'),undefined);
  const captured = save('Shiitake');
  assert.equal(captured.speciesKey,'shiitake');
  handlers['setas-perito-model']({detail:null});
  store.setItem('setas_v6',JSON.stringify([{id,recipe,sKey:'shiitake',firestoreId:'doc'}]));
  assert.deepEqual(store.rows[0].modelSnapshot,captured);
  handlers['setas-perito-model']({detail:{recipe,baseline:{},an:{sp:{name:'Shiitake'}}}});
  store.setItem('setas_v6',JSON.stringify([{id:4,recipe,sKey:'shiitake'},{id:5,recipe,sKey:'shiitake'}]));
  assert.equal(store.rows[1].modelSnapshot,undefined);
});
