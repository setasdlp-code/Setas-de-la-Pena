'use strict';
// B5 (ADR-0012): los ingredientes "Valor sin diferenciar" llevan compositionStatus 'estimated'.
// Una receta que los usa sigue recibiendo tarjetas del optimizador, pero sin ajuste aplicable
// (la composición real no está medida), y el análisis lo declara en estimatedCompositionIds.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const cat = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');

test('todo ingrediente con la etiqueta "Valor sin diferenciar" está marcado como estimado', () => {
  const sin = cat.INGS.filter((g) => (g.tags || []).some((t) => /Valor sin diferenciar/.test(t)));
  // Eran 13 hasta el 2026-12-22, cuando `sms` (Vieira Junior et al. 2025) y `hoja_platano`
  // (Feedipedia 11813) dejaron la tripleta de plantilla por una medición publicada y perdieron
  // la etiqueta. Los otros 11 siguen sin medir.
  assert.ok(sin.length >= 11, `solo ${sin.length} con la etiqueta`);
  for (const id of ['sms', 'hoja_platano']) {
    assert.ok(!(cat.INGS.find((g) => g.id === id).tags || []).some((t) => /Valor sin diferenciar/.test(t)), id);
    assert.equal(cat.INGS.find((g) => g.id === id).compositionStatus, 'measured_literature');
  }
  for (const g of sin) assert.equal(g.compositionStatus, 'estimated', `${g.id} sin marca`);
});

test('analyze() lista los ingredientes estimados de la receta y no cambia la EB por ello', () => {
  const recipe = [{ id: 'paja_trigo', p: 72 }, { id: 'paja_soya', p: 28 }];
  const a = analyze(recipe, 'p_ostreatus_gris', cat.INGS, cat.SPP);
  assert.deepEqual(a.estimatedCompositionIds, ['paja_soya']);
  const limpio = cat.INGS.map((g) => (g.id === 'paja_soya' ? { ...g, compositionStatus: undefined } : g));
  const b = analyze(recipe, 'p_ostreatus_gris', limpio, cat.SPP);
  assert.equal(a.eb, b.eb);
});
