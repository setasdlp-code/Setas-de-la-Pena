'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { evidence } = require('./formulation-history.js');
const sKey = 'p_ostreatus_gris';
const recipe = [{id:'a',p:100}];
const row = (id,be)=>({sKey,be,loteId:id,recipe:[{id,p:100}],outcome:{status:be?'completed-success':'completed-zero-yield',verified:true}});

test('un promedio de especie sin coincidencias no se atribuye a la candidata',()=>{
  const other = evidence({sKey,recipe,rows:[row('b',100)]});
  assert.equal(other.status,'different');
  assert.equal(other.mean,null);
  assert.equal(other.matches,0);
  assert.equal(evidence({sKey,recipe,rows:[]}).status,'empty');
  assert.equal(evidence({sKey,recipe,rows:[{...row('a',100),outcome:{verified:false}}]}).status,'excluded');
});
test('conserva cosechas verificadas en cero y separa las recetas',()=>{
  const rows = [row('a',0),row('b',80)];
  const a = evidence({sKey,recipe,rows});
  assert.equal(a.status,'matched');
  assert.equal(a.mean,0);
  assert.equal(a.matches,1);
  assert.equal(evidence({sKey,recipe:rows[1].recipe,rows}).mean,80);
});
