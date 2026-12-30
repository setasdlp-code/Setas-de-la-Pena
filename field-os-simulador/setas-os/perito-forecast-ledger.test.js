'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {tmpdir} = require('node:os');
const path = require('node:path');
const {generateKeyPairSync} = require('node:crypto');
const {ledger} = require('./perito-forecast-ledger.cjs');
const {captureForecast,evaluateForecast} = require('./eb-forecast-record');

test('registro externo firmado, exclusivo y verificable sin clave privada',async t=>{
  const directory=fs.mkdtempSync(path.join(tmpdir(),'perito-ledger-'));
  t.after(()=>fs.rmSync(directory,{recursive:true,force:true}));
  const keys=generateKeyPairSync('ed25519');
  const writer=ledger({directory,...keys});
  const reader=ledger({directory,publicKey:keys.publicKey});
  const snapshot=captureForecast({at:'2020-01-01T00:00:00Z',modelVersion:'test',sKey:'test',recipe:[{id:'fixture',p:100}],
    forecast:{central:50,low:30,high:70}});
  const id='test-1';
  assert.throws(()=>writer.recordFinal(id,0));
  writer.recordForecast(id,snapshot);
  assert.throws(()=>writer.recordForecast(id,snapshot),{code:'EEXIST'});
  await new Promise(resolve=>setTimeout(resolve,5));
  writer.recordFirst(id);
  writer.recordFinal(id,0);
  assert.throws(()=>writer.recordFinal(id,1),{code:'EEXIST'});
  writer.recordFirst('late');
  assert.throws(()=>writer.recordForecast('late',snapshot),/resultado/);
  const lot={id,estado:'closed',dryWeightKg:1,forecastSnapshot:snapshot,
    outcome:{status:'completed-zero-yield',verified:true},...reader.chronology(id)};
  const eligible=(row,source=reader)=>evaluateForecast(row,[],{asOf:Date.now(),verifyChronology:source.verifyChronology}).prospectiveEligible;
  assert.equal(eligible(lot),true);
  assert.equal(eligible({...lot,forecastSnapshot:{...snapshot,modelVersion:'otro'}}),false);
  assert.equal(eligible(lot,ledger({directory,...generateKeyPairSync('ed25519')})),false);
  const final=path.join(directory,fs.readdirSync(directory).find(x=>x.endsWith('.final.json')));
  const event=JSON.parse(fs.readFileSync(final));
  event.payload+=' ';
  fs.writeFileSync(final,JSON.stringify(event));
  assert.equal(eligible(lot),false);
});
