'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { priorities } = require('./formulation-priorities.js');
const influence = [{id:'a',ebSpread:5},{id:'b',ebSpread:1},{id:'c',ebSpread:0}];
const passport = influence.map(({id})=>({id,name:id,lotCount:1,missingPrice:id==='b'}));

test('separa las brechas de precio de la sensibilidad aislada y no suma efectos',()=>{
  const result = priorities({passport,report:{influence},margin:{lowMargin:-5,highMargin:9}});
  assert.deepEqual(result.priceGaps,['b']);
  assert.deepEqual(result.composition,[{name:'a',spread:5},{name:'b',spread:1}]);
  assert.equal(result.crossesZero,true);
});
test('un dato desconocido nunca se interpreta como margen nulo ni como influencia',()=>{
  assert.deepEqual(priorities({passport:[{name:'x',missingPrice:true,lotCount:0}],margin:{lowMargin:null,highMargin:20}}),
    {priceGaps:[],composition:[],crossesZero:false});
});
