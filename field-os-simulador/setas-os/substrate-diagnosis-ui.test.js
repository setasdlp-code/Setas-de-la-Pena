'use strict';
// Textos del diagnóstico que dependen de la procedencia del pH, de los bloqueos por
// ingrediente inhibitorio y del exceso de aditivos (ADR-0012).
const { test } = require('node:test');
const assert = require('node:assert/strict');

const cat = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');
const { diagnose } = require('./substrate-diagnosis.js');

const run = (recipe, sKey, opts) => diagnose(analyze(recipe, sKey, cat.INGS, cat.SPP, opts), sKey);
const texts = (d) => d.sugs.map((s) => s.tx).join('\n');

test('pH estimado fuera de rango es aviso, nunca error, y se rotula "sin medir"', () => {
  const d = run([{ id: 'paja_trigo', p: 70 }, { id: 'salvado_trigo', p: 20 }, { id: 'carbonato_calcio', p: 10 }], 'p_ostreatus_gris');
  const ph = d.sugs.filter((s) => /^pH /.test(s.tx));
  assert.ok(ph.length, 'debe haber una línea de pH');
  for (const s of ph) {
    assert.notEqual(s.t, 'error');
    assert.match(s.tx, /estimado \(sin medir\)/);
  }
});

test('pH medido se rotula "medido"', () => {
  const d = run([{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }], 'p_ostreatus_gris', { phMeasured: 6.5 });
  assert.ok(d.sugs.some((s) => /^pH medido/.test(s.tx)));
});

test('pino fresco: se informa el bloqueo (EB 0) y no el piso del modelo', () => {
  const d = run([{ id: 'aserrin_pino', p: 70 }, { id: 'salvado_trigo', p: 30 }], 'p_ostreatus_gris');
  assert.match(texts(d), /EB 0:/);
  assert.doesNotMatch(texts(d), /piso del modelo/);
});

test('exceso de yeso se muestra con su dosis', () => {
  const d = run([{ id: 'paja_trigo', p: 70 }, { id: 'salvado_trigo', p: 10 }, { id: 'yeso', p: 20 }], 'p_ostreatus_gris');
  assert.match(texts(d), /Exceso de aditivo mineral: yeso 20\.0% \(dosis 2%\)/);
});

test('B4: una especie con paramProvenance muestra el aviso; una sin él, no', () => {
  const rec = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }];
  const melena = run(rec, 'lions_mane');
  assert.match(texts(melena), /Parámetros de Melena de León sin respaldo verificado: EB \(en conflicto con la KB\)/);
  const gris = run(rec, 'p_ostreatus_gris');
  assert.doesNotMatch(texts(gris), /sin respaldo verificado/);
  for (const k of ['p_ostreatus_blanco', 'enoki', 'nameko']) {
    assert.deepEqual(Object.keys(cat.SPP[k].paramProvenance).sort(), ['cn', 'eb', 'n', 'ph']);
  }
  // Revisión 2026-12-22 (ADR-0016): cada marca dice lo que la ficha dice de verdad.
  // Melena: hericium_erinaceus.md:156 NIEGA los rangos universales de EB, no los calla.
  assert.equal(cat.SPP.lions_mane.paramProvenance.eb, 'en_conflicto_con_kb');
  // Rosa: el pH 7,0 de la ficha es el del medio de cultivo madre, no el del sustrato, así
  // que no contradice el rango de aquí; es ausencia de dato, no conflicto.
  assert.equal(cat.SPP.p_djamor_rosa.paramProvenance.ph, 'sin_fuente');
  // Blanca: «Pleurotus florida» es sinónimo en GBIF, no especie aceptada; queda dicho.
  assert.match(cat.SPP.p_ostreatus_blanco.notes, /SIN[ÓO]NIMO de Pleurotus pulmonarius/);
});
