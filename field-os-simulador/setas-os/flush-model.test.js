const test=require('node:test');const assert=require('node:assert');
const F=require('./flush-model.js');
test('flush-model: factor 1 en Nref, crece con oleadas y no aplica sin dato',()=>{
 assert.equal(F.flushFactor('shiitake',3),1);
 assert.ok(F.flushFactor('shiitake',5)>1&&F.flushFactor('shiitake',2)<1);
 assert.equal(F.flushFactor('shiitake',null),null);assert.equal(F.flushFactor('enoki',3),null);
 assert.equal(F.ebForFlushes(50,'enoki',2),50);
});
test('flush-model: shiitake reproduce la razón 2 vs 5 oleadas (El Sebaaly / Zhou ≈ 0,71)',()=>{
 const ratio=F.flushFactor('shiitake',2)/F.flushFactor('shiitake',5);
 assert.ok(Math.abs(ratio-0.71)<0.03,String(ratio));
});
