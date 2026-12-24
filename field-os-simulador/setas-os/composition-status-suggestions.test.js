'use strict';
// B5 (ADR-0012) y DOC-0176: la etiqueta de composición y compositionStatus concuerdan.
// Una receta que los usa sigue recibiendo tarjetas del optimizador, pero sin ajuste aplicable
// (la composición real no está medida), y el análisis lo declara en estimatedCompositionIds.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const cat = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');

test('la etiqueta de composición y compositionStatus no se contradicen', () => {
  // La etiqueta «Valor sin diferenciar — ver peritaje» marcaba las trece composiciones de
  // plantilla de DOC-0175. Tras aplicar las ocho filas de DOC-0176 (2026-12-22) ya no la lleva
  // ninguna: seis pasaron a `measured_literature` con su fuente y las demás a una etiqueta que
  // dice por qué siguen sin medir. Lo que se comprueba ahora es que esas etiquetas y el
  // compositionStatus digan lo mismo.
  const flagged = cat.INGS.filter((g) => (g.tags || []).some((t) => /Valor sin diferenciar|Sin fuente publicada|Sin valor único/.test(t)));
  assert.ok(flagged.length >= 6, `solo ${flagged.length} etiquetados`);
  for (const g of flagged) assert.equal(g.compositionStatus, 'estimated', `${g.id} etiquetado pero no estimado`);

  // Los seis que sí tienen fuente publicada, con la fila de DOC-0176 que los cambió.
  for (const id of ['sms', 'hoja_platano', 'paja_soya', 'rastrojo_frijol', 'kikuyo', 'cascara_cacao', 'cascara_platano']) {
    const g = cat.INGS.find((x) => x.id === id);
    assert.equal(g.compositionStatus, 'measured_literature', id);
    assert.ok((g.provenance?.claims || []).length, `${id} sin claims de procedencia`);
    assert.ok(!(g.tags || []).some((t) => /Valor sin diferenciar/.test(t)), id);
  }
});

test('un insumo excluido de la formulación automática está marcado como estimado', () => {
  // Fila 8 de DOC-0176: los cinco sin fuente publicada, más el estiércol equino (fila 6, cuyo
  // C:N depende de la cama). El motor no los propone; la persona sí puede ponerlos a mano.
  const excluded = cat.INGS.filter((g) => g.excludeFromAutoFormulation === true).map((g) => g.id).sort();
  assert.deepEqual(excluded, ['cascara_aguacate', 'cascarilla_quinua', 'estiercol_equino', 'pulpa_cacao', 'residuo_clavel', 'tallo_rosa']);
  for (const id of excluded) assert.equal(cat.INGS.find((g) => g.id === id).compositionStatus, 'estimated', id);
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

test('ni el optimizador ni el recomendador proponen un insumo excluido', () => {
  // Antes de la fila 8, recipe-recommender.js elegía pulpa de cacao como suplemento de
  // nitrógeno para las tres orellanas, por un 2,5 % de N que no tiene fuente.
  const RO = require('./recipe-optimizer.js');
  const T = require('./species-targets.js');
  const R = require('./recipe-recommender.js');
  Object.assign(globalThis, cat);
  globalThis.SetasScoring = require('./scoring.js');
  const excluded = new Set(cat.INGS.filter((g) => g.excludeFromAutoFormulation === true).map((g) => g.id));

  const available = {};
  for (const g of cat.INGS) available[g.id] = 100;
  for (const sKey of ['p_ostreatus_gris', 'p_ostreatus_blanco', 'p_djamor_rosa']) {
    for (const rec of R.recommendRecipes(available, sKey, cat.INGS, cat.SPP) || []) {
      for (const it of rec.ingredients) assert.ok(!excluded.has(it.id), `${sKey}: el recomendador propone ${it.id}`);
    }
  }

  // Y el optimizador tampoco, ni siquiera con bodega llena de los excluidos.
  for (const sKey of ['p_ostreatus_gris', 'p_ostreatus_blanco']) {
    const recipe = [{ id: 'paja_trigo', p: 100 }];
    const resolveSpp = (r) => T.applyToSpp(cat.SPP, sKey, r, cat.INGS);
    const evaluate = RO.createRecipeEvaluator({ sKey, ings: cat.INGS, resolveSpp, stockIds: excluded, analyzeFn: analyze, blendEB: (a) => a.eb });
    const spp = resolveSpp(recipe);
    const an = analyze(recipe, sKey, cat.INGS, spp);
    const opt = RO.generateOptimizer(an, sKey, excluded, recipe, cat.INGS, [], an.eb, true, {}, spp, {}, evaluate);
    for (const it of opt.items) {
      if (it.apply?.id) assert.ok(!excluded.has(it.apply.id), `${sKey}: el optimizador propone ${it.apply.id}`);
    }
  }
});
