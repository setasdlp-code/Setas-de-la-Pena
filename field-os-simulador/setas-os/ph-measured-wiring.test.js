'use strict';
// El pH medido tras la mezcla vive en el Lote (Bitácora, `phMedido`). peritoContextFor es el único
// lugar que analiza la receta de un Lote concreto, así que es donde se pasa a analyze() (ADR-0012).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const cat = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');

const jsx = fs.readFileSync(path.join(__dirname, 'simulador-app.jsx'), 'utf8');

test('peritoContextFor pasa lote.phMedido a analyze() como phMeasured', () => {
  const start = jsx.indexOf('const peritoContextFor=');
  const block = jsx.slice(start, start + 2500);
  assert.match(block, /lote\.phMedido/);
  assert.match(block, /analyze\(receta,snapshot\.sKey,INGS,SPP,phMedido!==null\?\{phMeasured:phMedido\}:\{\}\)/);
});

test('con pH medido analyze() reporta phSource measured y usa ese valor', () => {
  const rec = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }];
  const est = analyze(rec, 'p_ostreatus_gris', cat.INGS, cat.SPP);
  const med = analyze(rec, 'p_ostreatus_gris', cat.INGS, cat.SPP, { phMeasured: 5.2 });
  assert.equal(est.phSource, 'estimated');
  assert.equal(med.phSource, 'measured');
  assert.equal(med.avgPh, 5.2);
});
