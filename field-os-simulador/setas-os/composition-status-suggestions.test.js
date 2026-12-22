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
  // Eran 13 hasta el 2026-12-22, cuando `sms` (Vieira Junior et al. 2025), `hoja_platano`
  // (Feedipedia 11813), `paja_soya` (ficha 19916) y `rastrojo_frijol` (ficha 266) dejaron la
  // tripleta de plantilla por una medición publicada y perdieron la etiqueta. Quedan 9 sin medir.
  assert.ok(sin.length >= 9, `solo ${sin.length} con la etiqueta`);
  for (const id of ['sms', 'hoja_platano', 'paja_soya', 'rastrojo_frijol']) {
    assert.ok(!(cat.INGS.find((g) => g.id === id).tags || []).some((t) => /Valor sin diferenciar/.test(t)), id);
    assert.equal(cat.INGS.find((g) => g.id === id).compositionStatus, 'measured_literature');
  }
  for (const g of sin) assert.equal(g.compositionStatus, 'estimated', `${g.id} sin marca`);
});

test('analyze() lista los ingredientes estimados de la receta y no cambia la EB por ello', () => {
  // `cascarilla_quinua` sigue sin fuente publicada; antes esta receta usaba `paja_soya`, que
  // pasó a measured_literature el 2026-12-22 (Feedipedia 19916).
  const recipe = [{ id: 'paja_trigo', p: 72 }, { id: 'cascarilla_quinua', p: 28 }];
  const a = analyze(recipe, 'p_ostreatus_gris', cat.INGS, cat.SPP);
  assert.deepEqual(a.estimatedCompositionIds, ['cascarilla_quinua']);
  const limpio = cat.INGS.map((g) => (g.id === 'cascarilla_quinua' ? { ...g, compositionStatus: undefined } : g));
  const b = analyze(recipe, 'p_ostreatus_gris', limpio, cat.SPP);
  assert.equal(a.eb, b.eb);
});
