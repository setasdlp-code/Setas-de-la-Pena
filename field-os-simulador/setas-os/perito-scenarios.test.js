'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  normalizeRecipe,
  recipeDistance,
  noveltyScore,
  applyMutation,
  evaluateScenario,
  paretoFront,
  generateCoformulationSeeds,
  searchScenarios,
  selectRecommended,
  dominantBaseKey,
  objectiveVector,
  classifyEvidence,
} = require('./perito-scenarios.js');

const ingredients = [
  { id: 'sawdust', name: 'Aserrín', role: 'base' },
  { id: 'bran', name: 'Salvado', role: 'supplement' },
  { id: 'husk', name: 'Cascarilla', role: 'air' },
  { id: 'corncob', name: 'Tuza', role: 'air' },
];

const analyze = (recipe) => {
  const p = Object.fromEntries(recipe.map(r => [r.id, r.p]));
  const bran = p.bran || 0;
  const air = (p.husk || 0) + (p.corncob || 0);
  const base = p.sawdust || 0;
  return {
    bran,
    air,
    base,
    sp: { supplementation_max: 20 },
    trichoderma: bran > 28,
    suppP: bran,
    tot: recipe.reduce((s, r) => s + r.p, 0),
  };
};

const score = (an) => {
  const safety = an.trichoderma ? 35 : Math.max(55, 96 - Math.max(0, an.bran - 20) * 3);
  const agronomy = Math.max(0, 65 + Math.min(an.bran, 20) * 1.4 + Math.min(an.air, 15) * 0.7 - Math.max(0, an.air - 25));
  const economy = Math.max(0, 95 - an.bran * 1.4);
  return {
    score: Math.round((safety + agronomy + economy) / 3),
    dimensions: {
      safety: { score: Math.round(safety), status: safety >= 80 ? 'approved' : 'review' },
      agronomy: { score: Math.round(agronomy), status: 'acceptable' },
      economy: { score: Math.round(economy), status: 'acceptable' },
    },
    uncertainty: {
      eb: { confidence: 'medium' },
      risk: { confidence: 'medium' },
    },
    provenance: { score: { type: 'test-model' } },
  };
};

test('normaliza receta a 100 sin perder proporciones', () => {
  const r = normalizeRecipe([{ id: 'a', p: 70 }, { id: 'b', p: 20 }]);
  assert.ok(Math.abs(r.reduce((s, x) => s + x.p, 0) - 100) < 0.02);
  assert.ok(r[0].p > r[1].p);
});

test('search diagnostics report actual rejection constraints with deterministic counts', () => {
  const params={recipe:[{id:'sawdust',p:80},{id:'bran',p:20}],ingredients,analyze:r=>({...analyze(r),cost:2000}),score,
    maxCost:1,generations:2,beamWidth:6};
  const out=searchScenarios(params);
  assert.equal(out.ranked.length,0);
  const reason=out.diagnostics.rejectionReasons.find(r=>r.code==='maxCost');
  assert.ok(reason?.count>0);
  assert.equal(reason.count,out.evaluations-1,'count alternatives, excluding baseline');
  assert.ok(out.diagnostics.baselineFailures.includes('maxCost'));
  assert.deepEqual(out.diagnostics,searchScenarios(params).diagnostics);
  const valid=searchScenarios({...params,maxCost:0});
  assert.ok(valid.ranked.length>0);
  assert.ok(!valid.diagnostics.rejectionReasons.some(r=>r.code==='maxCost'));
});

test('distancia y novedad detectan recetas diferentes', () => {
  const a = [{ id: 'a', p: 80 }, { id: 'b', p: 20 }];
  const b = [{ id: 'a', p: 50 }, { id: 'c', p: 50 }];
  assert.ok(recipeDistance(a, b) > 0.4);
  assert.equal(noveltyScore(a, [{ recipe: a }]), 0);
  assert.ok(noveltyScore(b, [{ recipe: a }]) > 50);
});

test('mutación reequilibra el resto de la receta', () => {
  const r = applyMutation(
    [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }],
    { type: 'set', id: 'husk', value: 10 }
  );
  const m = Object.fromEntries(r.map(x => [x.id, x.p]));
  assert.ok(Math.abs(r.reduce((s, x) => s + x.p, 0) - 100) < 0.02);
  assert.equal(Math.round(m.husk), 10);
  assert.ok(m.sawdust < 90);
});

test('mutación preserva ingredientes fijados', () => {
  const r = applyMutation(
    [{ id: 'sawdust', p: 70 }, { id: 'bran', p: 20 }, { id: 'husk', p: 10 }],
    { type: 'set', id: 'corncob', value: 8, lockedIds: ['bran'] },
    { bran: 20, corncob: 20 }
  );
  const m = Object.fromEntries(r.map(x => [x.id, x.p]));
  assert.ok(Math.abs(m.bran - 20) < 0.05);
  assert.ok(Math.abs(r.reduce((s, x) => s + x.p, 0) - 100) < 0.05);
});

test('Pareto conserva tradeoffs reales', () => {
  const cs = [
    { id: 'a', evaluation: { dimensions: { safety: { score: 90 }, agronomy: { score: 80 }, economy: { score: 60 } } } },
    { id: 'b', evaluation: { dimensions: { safety: { score: 80 }, agronomy: { score: 90 }, economy: { score: 60 } } } },
    { id: 'c', evaluation: { dimensions: { safety: { score: 70 }, agronomy: { score: 70 }, economy: { score: 50 } } } },
  ];
  const ids = paretoFront(cs).map(x => x.id);
  assert.deepEqual(ids.sort(), ['a', 'b']);
});

test('búsqueda explora escenarios completos y devuelve alternativas', () => {
  const recipe = [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }];
  const out = searchScenarios({
    recipe,
    ingredients,
    analyze,
    score,
    history: [{ recipe }],
    generations: 3,
    beamWidth: 12,
    stepPct: 5,
    roleCaps: { supplement: 20, air: 20, base: 100 },
    ingredientCaps: { bran: 20, husk: 20, corncob: 20 },
  });
  assert.ok(out.explored > 5);
  assert.ok(out.pareto.length > 0);
  assert.ok(out.best.utility >= out.baseline.utility || out.best.evaluation.novelty > 0);
  assert.ok(out.recommended.length > 0);
  assert.ok(out.recommended.every(x => x.path.length > 0));
});

test('búsqueda completa conserva porcentaje de ingrediente fijado', () => {
  const recipe = [{ id: 'sawdust', p: 70 }, { id: 'bran', p: 20 }, { id: 'husk', p: 10 }];
  const out = searchScenarios({
    recipe,
    ingredients,
    analyze,
    score,
    generations: 2,
    beamWidth: 10,
    stepPct: 4,
    lockedIds: new Set(['bran']),
    roleCaps: { supplement: 20, air: 20, base: 100 },
    ingredientCaps: { bran: 20, husk: 20, corncob: 20 },
  });
  assert.deepEqual(out.lockedIds, ['bran']);
  for (const c of out.pareto) {
    const bran = c.recipe.find(r => r.id === 'bran');
    assert.ok(bran);
    assert.ok(Math.abs(bran.p - 20) < 0.05);
  }
});

test('modo solo bodega no propone ingredientes fuera de stock', () => {
  const out = searchScenarios({
    recipe: [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }],
    ingredients,
    analyze,
    score,
    generations: 1,
    stepPct: 5,
    useStock: true,
    stockIds: new Set(['sawdust', 'bran', 'husk']),
  });
  assert.equal(out.pareto.some(x => x.recipe.some(r => r.id === 'corncob')), false);
});

test('compatibilidad de especie y catálogo conocido son restricciones duras', () => {
  const catalog = [
    { id: 'base', role: 'base_carbono', cs: ['target'] },
    { id: 'ajeno', role: 'aireador', cs: ['other_species'] },
  ];
  const result = evaluateScenario({
    recipe: [{ id: 'base', p: 90 }, { id: 'ajeno', p: 10 }],
    ingredients: catalog,
    context: { sKey: 'target' },
    profile: { maxSupp: 20, maxCafe: 30 },
    analyze: recipe => ({ tot: recipe.reduce((sum, row) => sum + row.p, 0), cafeP: 0 }),
    score: () => ({ score: 99, dimensions: { safety: { score: 99 }, agronomy: { score: 99 }, economy: { score: 99 } } }),
  });
  assert.equal(result.allowed, false);
  assert.deepEqual(result.constraintFailures, ['species_incompatible:ajeno']);
});

test('stock-only search never recommends an ingredient incompatible with the target species', () => {
  const catalog = [
    { id: 'base', role: 'base_carbono', cs: ['target'], cost: 10 },
    { id: 'supp', role: 'suplemento_n', cs: ['target'], cost: 20 },
    { id: 'ajeno', role: 'aireador', cs: ['other_species'], cost: 1 },
  ];
  const spp = { target: { supplementation_max: 20 } };
  const out = searchScenarios({
    recipe: [{ id: 'base', p: 90 }, { id: 'supp', p: 10 }],
    ingredients: catalog,
    context: { sKey: 'target', spp },
    targetKey: 'target',
    spp,
    analyze: recipe => ({
      tot: recipe.reduce((sum, row) => sum + row.p, 0),
      cafeP: 0,
      foreign: recipe.some(row => row.id === 'ajeno'),
    }),
    score: analysis => ({
      score: analysis.foreign ? 99 : 60,
      dimensions: { safety: { score: 90 }, agronomy: { score: analysis.foreign ? 99 : 60 }, economy: { score: 90 } },
      uncertainty: { eb: { confidence: 'low' }, risk: { confidence: 'low' } },
    }),
    useStock: true,
    stockIds: new Set(['base', 'supp', 'ajeno']),
    generations: 1,
    roleCaps: { base_carbono: 100, suplemento_n: 20, aireador: 20 },
  });
  assert.equal(out.ranked.some(candidate => candidate.recipe.some(row => row.id === 'ajeno')), false);
  assert.equal(out.recommended.some(candidate => candidate.recipe.some(row => row.id === 'ajeno')), false);
});

test('Perito consume SetasFormulatorAPI y no conoce controles internos del Formulador', () => {
  const bridge = fs.readFileSync(path.join(__dirname, 'perito-scenarios-bridge.js'), 'utf8');
  const formulatorApi = fs.readFileSync(path.join(__dirname, 'formulator-api.js'), 'utf8');
  const hook = fs.readFileSync(path.join(__dirname, 'perito-scoring-hook.js'), 'utf8');

  assert.match(bridge, /import '\.\/formulator-api\.js';/);
  assert.match(bridge, /SetasFormulatorAPI/);
  assert.match(bridge, /formulator\.applyRecipe/);
  assert.match(bridge, /formulator\.undoRecipe/);
  assert.match(bridge, /formulator\.getState/);
  assert.doesNotMatch(bridge, /applyRecipeViaDom/);
  assert.doesNotMatch(bridge, /aria-label\^=\"Porcentaje de /);
  assert.doesNotMatch(bridge, /Agregar \$\{name\} a la receta/);
  assert.doesNotMatch(bridge, /Quitar \$\{name\} de la receta/);

  assert.match(formulatorApi, /globalThis\.SetasFormulatorAPI/);
  assert.match(formulatorApi, /registerNativeAdapter/);
  assert.match(formulatorApi, /const applyRecipe = async/);
  assert.match(formulatorApi, /const undoRecipe = async/);
  assert.match(formulatorApi, /adapterType/);
  assert.match(formulatorApi, /no_native_adapter/);

  assert.match(bridge, /SetasPeritoScenarios\.searchScenarios/);
  assert.match(bridge, /localStorage\.getItem\('setas_workmode'\)/);
  assert.match(bridge, /g\.cs\.includes\(sKey\)/);
  assert.match(bridge, /rawTotal > 101/);
  assert.match(bridge, /Asistente de Co-formulación/);
  assert.match(bridge, /Completar mi receta/);
  assert.match(bridge, /__bridgeRecompute:\s*true/);
  assert.match(bridge, /historyCalibrationFor\(context\.sKey/);
  assert.doesNotMatch(bridge, /blendedEB:\s*detail\.baseline/);
  assert.match(hook, /import '\.\/perito-scenarios-bridge\.js';/);
});

// ── selectRecommended — diversidad de base primero, type como criterio
// secundario de relleno (no de selección primaria) ──────────────────
test('selectRecommended prioriza combinaciones de base no vistas antes de repetir una', () => {
  const mk = (id, group, type) => ({ id, recipe: [{ id: group, p: 100 }], type });
  const groupKeyFor = c => c.recipe[0].id;
  // Orden = orden de utilidad (ya viene ordenado por el llamador).
  const candidates = [
    mk('c1', 'baseA', 'rendimiento'),
    mk('c2', 'baseA', 'economia'),
    mk('c3', 'baseB', 'rendimiento'),
    mk('c4', 'baseA', 'alternativa'),
  ];
  const out = selectRecommended(candidates, { groupKeyFor, limit: 4 });
  assert.deepEqual(out.map(c => c.id), ['c1', 'c3', 'c2', 'c4']);
});

// ── dominantBaseKey — la identidad estructural de una receta cuenta solo
// bases con participación real, no cualquier base_carbono presente ──────
// Caso real encontrado con el catálogo de producción: 8 de 12 tarjetas de
// "Generador de recetas" para Orellana Gris eran kikuyo 30-35% + hojarasca
// 44-51% + UN relleno distinto cada vez al 1.6-12% (cáscara de plátano,
// sms, paja de soya, tallo de floricultura...). structKeyFor (que contaba
// cualquier base_carbono presente) las veía como 4-8 "grupos distintos" —
// dominantBaseKey debe verlas como una sola receta real.
test('dominantBaseKey ignora bases_carbono minoritarias — mismo relleno al 5-12% no cuenta como base distinta', () => {
  const roleById = new Map([
    ['kikuyo', 'base_carbono'], ['hojarasca', 'base_carbono'],
    ['cascara_platano', 'base_carbono'], ['sms', 'base_carbono'], ['paja_soya', 'base_carbono'],
  ]);
  const variant = filler => [
    { id: 'kikuyo', p: 32 }, { id: 'hojarasca', p: 49 }, { id: filler, p: 8 },
  ];
  const keys = new Set([
    dominantBaseKey(variant('cascara_platano'), roleById),
    dominantBaseKey(variant('sms'), roleById),
    dominantBaseKey(variant('paja_soya'), roleById),
  ]);
  assert.equal(keys.size, 1, `variantes con solo el relleno menor distinto deben compartir clave; hubo ${keys.size}: ${[...keys]}`);
  assert.equal([...keys][0], 'hojarasca+kikuyo');
});

test('dominantBaseKey sí distingue recetas con distintas bases dominantes', () => {
  const roleById = new Map([
    ['kikuyo', 'base_carbono'], ['hojarasca', 'base_carbono'],
    ['retamo_espinoso', 'base_carbono'], ['carton_corrugado', 'base_carbono'],
  ]);
  const a = dominantBaseKey([{ id: 'kikuyo', p: 32 }, { id: 'hojarasca', p: 49 }, { id: 'retamo_espinoso', p: 8 }], roleById);
  const b = dominantBaseKey([{ id: 'retamo_espinoso', p: 39 }, { id: 'carton_corrugado', p: 26 }, { id: 'hojarasca', p: 8 }], roleById);
  assert.notEqual(a, b);
});

test('selectRecommended prefiere un type no visto sobre repetir type, aunque tenga menor utilidad', () => {
  const mk = (id, group, type) => ({ id, recipe: [{ id: group, p: 100 }], type });
  const groupKeyFor = c => c.recipe[0].id;
  const candidates = [
    mk('c1', 'baseA', 'rendimiento'),
    mk('c2', 'baseA', 'rendimiento'), // mayor utilidad que c3, pero repite type
    mk('c3', 'baseA', 'economia'),    // menor utilidad, pero type nuevo
  ];
  const out = selectRecommended(candidates, { groupKeyFor, limit: 2 });
  assert.deepEqual(out.map(c => c.id), ['c1', 'c3']);
});

test('generateCoformulationSeeds completa fórmula parcial anclando ingredientes existentes y sumando 100%', () => {
  const spp = {
    test_sp: {
      cn_optimal: { ideal: 30, min: 20, max: 40 },
      supplementation_max: 20,
    },
  };
  const catalog = [
    { id: 'aserrin_roble', name: 'Aserrín de Roble', role: 'base_carbono', c: 50, n: 0.1, cn: 500, moisture: 10 },
    { id: 'salvado_trigo', name: 'Salvado de Trigo', role: 'suplemento_n', c: 45, n: 2.5, cn: 18, moisture: 12 },
    { id: 'cascarilla_arroz', name: 'Cascarilla de Arroz', role: 'aireador', c: 40, n: 0.5, cn: 80, moisture: 10 },
    { id: 'carbonato_calcio', name: 'Carbonato de Calcio', role: 'aditivo_ph', c: 0, n: 0, cn: 0, moisture: 0 },
    { id: 'yeso', name: 'Yeso', role: 'aditivo_estructura', c: 0, n: 0, cn: 0, moisture: 0 },
  ];

  const partial = [{ id: 'aserrin_roble', p: 40 }];
  const seeds = generateCoformulationSeeds({
    targetKey: 'test_sp',
    partialRecipe: partial,
    ingredients: catalog,
    spp,
    profileKey: 'produccion',
  });

  assert.ok(seeds.length > 0, 'debe generar semillas co-formuladas');
  seeds.forEach(s => {
    const tot = s.recipe.reduce((sum, r) => sum + r.p, 0);
    assert.ok(Math.abs(tot - 100) < 0.2, `la semilla debe sumar 100%, dio ${tot}`);
    const oak = s.recipe.find(r => r.id === 'aserrin_roble');
    assert.ok(oak && oak.p >= 40, 'debe preservar o incrementar la base anclada');
  });
});

test('searchScenarios con receta parcial retorna isPartial=true y añade diffs en addedIngredients', () => {
  const spp = {
    test_sp: {
      cn_optimal: { ideal: 30, min: 20, max: 40 },
      supplementation_max: 20,
      eb_baseline: 40,
      eb_optimal: 90,
      spawn_rate: 8,
    },
  };
  const catalog = [
    { id: 'aserrin_roble', name: 'Aserrín de Roble', role: 'base_carbono', c: 50, n: 0.1, cn: 500, moisture: 10, cost: 300 },
    { id: 'salvado_trigo', name: 'Salvado de Trigo', role: 'suplemento_n', c: 45, n: 2.5, cn: 18, moisture: 12, cost: 1200 },
    { id: 'cascarilla_arroz', name: 'Cascarilla de Arroz', role: 'aireador', c: 40, n: 0.5, cn: 80, moisture: 10, cost: 400 },
    { id: 'carbonato_calcio', name: 'Carbonato de Calcio', role: 'aditivo_ph', c: 0, n: 0, cn: 0, moisture: 0, cost: 500 },
    { id: 'yeso', name: 'Yeso', role: 'aditivo_estructura', c: 0, n: 0, cn: 0, moisture: 0, cost: 500 },
  ];

  const analyzeMock = (recipe) => {
    const p = Object.fromEntries(recipe.map(r => [r.id, r.p]));
    return {
      tot: recipe.reduce((s, r) => s + r.p, 0),
      eb: 75,
      cost: 500,
      cn: 30,
      sp: spp.test_sp,
      suppP: p.salvado_trigo || 0,
      trichoderma: false,
    };
  };

  const scoreMock = () => ({
    score: 85,
    dimensions: {
      safety: { score: 85, status: 'approved' },
      agronomy: { score: 85, status: 'acceptable' },
      economy: { score: 80, status: 'acceptable' },
    },
    uncertainty: { eb: { confidence: 'high' }, risk: { confidence: 'high' } },
  });

  const partial = [{ id: 'aserrin_roble', p: 45 }];
  const result = searchScenarios({
    recipe: partial,
    context: { sKey: 'test_sp', spp },
    targetKey: 'test_sp',
    spp,
    ingredients: catalog,
    analyze: analyzeMock,
    score: scoreMock,
    searchMode: 'hybrid',
  });

  assert.equal(result.isPartial, true);
  assert.equal(result.partialTotal, 45);
  assert.ok(result.recommended.length > 0, 'debe tener recomendaciones');
  result.recommended.forEach(rec => {
    assert.ok(Array.isArray(rec.addedIngredients), 'debe incluir array de addedIngredients');
    assert.ok(rec.addedIngredients.length > 0, 'debe contener los ingredientes agregados');
    const tot = rec.recipe.reduce((s, r) => s + r.p, 0);
    assert.ok(Math.abs(tot - 100) < 0.2, `receta completada debe sumar 100%, dio ${tot}`);
  });
});

test('inventario cero corta la búsqueda sin recurrir silenciosamente al catálogo', () => {
  const out = searchScenarios({
    recipe: [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }],
    ingredients, analyze, score, useStock: true, stockIds: new Set(),
  });
  assert.equal(out.noStock, true);
  assert.equal(out.explored, 0);
  assert.deepEqual(out.recommended, []);
});

test('receta 100% fijada no genera una falsa alternativa', () => {
  const recipe = [{ id: 'sawdust', p: 80 }, { id: 'bran', p: 20 }];
  const out = searchScenarios({
    recipe, ingredients, analyze, score, generations: 2,
    lockedIds: new Set(['sawdust', 'bran']),
  });
  assert.equal(out.recommended.length, 0);
  assert.equal(out.best.id, 'baseline');
});

test('un ancla parcial explícitamente fijada conserva su porcentaje exacto', () => {
  const catalog = [
    { id: 'carbon', role: 'base_carbono', c: 50, n: 0.1, cn: 500, moisture: 10, cs: ['high'] },
    { id: 'other', role: 'base_carbono', c: 45, n: 0.5, cn: 90, moisture: 10, cs: ['high'] },
    { id: 'supp', role: 'suplemento_n', c: 42, n: 3, cn: 14, moisture: 10, cs: ['high'] },
  ];
  const spp = { high: { cn_optimal: { min: 40, ideal: 50, max: 70 }, supplementation_max: 20, eb_optimal: 100 } };
  const out = searchScenarios({
    recipe: [{ id: 'carbon', p: 40 }], targetKey: 'high', spp,
    context: { sKey: 'high' }, ingredients: catalog, searchMode: 'hybrid',
    lockedIds: new Set(['carbon']),
    analyze: recipe => ({ tot: 100, cn: 50, eb: 80, cost: 400, sp: spp.high }),
    score: () => ({ score: 80, dimensions: { safety: { score: 90 }, agronomy: { score: 80 }, economy: { score: 80 } } }),
  });
  assert.ok(out.recommended.length > 0);
  out.recommended.forEach(candidate => {
    assert.equal(candidate.recipe.find(row => row.id === 'carbon')?.p, 40);
  });
});

test('Pareto explícito conserva empate y orden determinista por clave canónica', () => {
  const mk = (id, recipe) => ({ id, recipe, utility: 80, evaluation: {
    score: 80,
    analysis: { cn: 35, moisture: 65, eb: 90, cost: 1000, sp: { cn_optimal: { min: 25, ideal: 35, max: 50 }, moisture: { ideal: 65 }, eb_optimal: 120 } },
    dimensions: { safety: { score: 90 }, agronomy: { score: 80 }, economy: { score: 80 } },
  } });
  const candidates = [mk('b', [{ id: 'z', p: 100 }]), mk('a', [{ id: 'a', p: 100 }])];
  assert.deepEqual(paretoFront(candidates).map(c => c.id), ['b', 'a']);
  assert.deepEqual(objectiveVector(candidates[0].evaluation), objectiveVector(candidates[1].evaluation));
});

test('diff Perito incluye antes/después, bajas y códigos de razón sin inflar evidencia', () => {
  const out = searchScenarios({
    recipe: [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }],
    ingredients, analyze, score, generations: 1, stepPct: 10,
  });
  const candidate = out.ranked.find(c => c.addedIngredients.some(change => change.change === 'removed' || change.change === 'decreased'));
  assert.ok(candidate);
  assert.ok(candidate.addedIngredients.every(change => Number.isFinite(change.beforeP) && Number.isFinite(change.afterP)));
  assert.equal(candidate.evaluation.evidenceClassification.tier, 'tier_3');
  assert.ok(candidate.evaluation.evidenceClassification.assessedConfidenceScore <= 35);
});


test('evidencia respalda campos específicos sin promover hipótesis agronómicas', () => {
  const catalog = { claims: [{ fields: ['cost'], method: 'reported' }] };
  assert.deepEqual(classifyEvidence({ provenance: { catalog } }).supportingEvidence, []);
  const provenance = {
    eb: { type: 'model+field-data', sampleSize: 4 },
    risk: { type: 'rule-inference', observed: false },
    catalog: {
      sources: { paper: { type: 'literature', doi: '10.1234/example' } },
      claims: [{ fields: ['cn'], sourceIds: ['paper'] }],
    },
  };
  const classified = classifyEvidence({ provenance });
  assert.equal(classified.tier, 'tier_3');
  assert.deepEqual(classified.supportingEvidence.map(x => [x.tier, x.fields]),
    [['tier_2', ['eb']], ['tier_1', ['cn']]]);
  assert.deepEqual(classifyEvidence({ provenance: { eb: { type: 'model+field-data', sampleSize: 0 } } }).supportingEvidence, []);
  const out = searchScenarios({
    recipe: [{ id: 'sawdust', p: 90 }, { id: 'bran', p: 10 }],
    ingredients: ingredients.map(g => ({ ...g, role: g.id === 'sawdust' ? 'base_carbono' : g.id === 'bran' ? 'suplemento_n' : 'aireador' })),
    analyze, score: an => ({ ...score(an), provenance }), generations: 1,
  });
  assert.ok(out.ranked.some(c => c.agronomicInsights.length));
  assert.ok(out.ranked.flatMap(c => c.agronomicInsights).every(x => x.evidenceTier === 'tier_3'));
});


test('Pareto no sustituye humedad ausente por agronomía ni descarta seguridad', () => {
  const make = (id, agronomy, safety, cost, moisture) => ({ id, evaluation: {
    analysis: { cn: 35, eb: 90, cost, moisture,
      sp: { cn_optimal: { min: 25, ideal: 35, max: 50 }, moisture: { ideal: 65 }, eb_optimal: 120 } },
    dimensions: { safety: { score: safety }, agronomy: { score: agronomy }, economy: { score: 80 } },
  } });
  const cheaper = make('cheaper', 60, 90, 500);
  const expensive = make('expensive', 95, 90, 1000);
  assert.equal(objectiveVector(cheaper.evaluation).moisture, null);
  assert.deepEqual(paretoFront([expensive, cheaper]).map(c => c.id), ['cheaper']);
  expensive.evaluation.analysis.moisture = 65;
  assert.deepEqual(paretoFront([expensive, cheaper]).map(c => c.id), ['cheaper']);
  const safer = make('safer', 60, 95, 1000, 65);
  assert.deepEqual(paretoFront([safer, cheaper]).map(c => c.id), ['safer', 'cheaper']);
  for (const moisture of [undefined, null, NaN, Infinity]) {
    assert.equal(objectiveVector(make('missing', 80, 90, 1000, moisture).evaluation).moistureMeasured, false);
  }
});

test('cs vacío excluye explícitamente, mientras que cs ausente conserva compatibilidad', () => {
  const evaluate = ingredient => evaluateScenario({
    recipe:[{id:'base',p:100}], ingredients:[{id:'base',role:'base_carbono',...ingredient}],
    context:{sKey:'target'}, profile:{maxSupp:20,maxCafe:30},
    analyze:()=>({tot:100,cafeP:0}), score:()=>({score:90,dimensions:{safety:{score:90}}}),
  });
  assert.deepEqual(evaluate({cs:[]}).constraintFailures,['species_incompatible:base']);
  assert.equal(evaluate({}).allowed,true);
});
