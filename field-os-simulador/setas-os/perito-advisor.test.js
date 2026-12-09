'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./perito-advisor.js');
const { analyze } = require('./substrate-analysis.js');
const { INGS } = require('./substrate-catalog.js');

const SK = 'p_ostreatus_gris';
const roleOf = (id) => INGS.find((g) => g.id === id)?.role;
const codes = (an) => A.detectIssues(an).map((i) => i.code).sort();

test('receta vacía: status empty, sin pasos', () => {
  const r = A.planCorrections({ recipe: [], sKey: SK });
  assert.equal(r.status, 'empty');
  assert.deepEqual(r.steps, []);
});

test('cada paso queda verificado por analyze() y la receta suma 100', () => {
  const r = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 70 }, { id: 'borra_cafe', p: 30 }], sKey: SK });
  assert.ok(r.issuesBefore.some((i) => i.code === 'supp_over'));
  assert.ok(r.steps.length > 0);
  assert.ok(!r.issuesAfter.some((i) => i.severity === 'error'), 'no quedan críticos');
  const total = r.recipe.reduce((s, x) => s + x.p, 0);
  assert.ok(Math.abs(total - 100) < 0.05, `total ${total}`);
  assert.deepEqual(codes(analyze(r.recipe, SK)), r.issuesAfter.map((i) => i.code).sort());
  r.steps.forEach((s) => assert.ok(s.resolves.length > 0 || s.introduces.length === 0));
});

test('los aditivos minerales respetan su tope por rol', () => {
  const r = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 85 }, { id: 'salvado_trigo', p: 15 }], sKey: SK });
  r.recipe.forEach((x) => {
    const cap = A.ROLE_MAX_PCT[roleOf(x.id)];
    if (Number.isFinite(cap)) assert.ok(x.p <= cap, `${x.id} ${x.p} > ${cap}`);
  });
  assert.ok(!r.issuesAfter.some((i) => i.code === 'no_minerals'));
});

test('allowedIds limita los insumos nuevos a los de Bodega', () => {
  const allowed = ['paja_trigo', 'borra_cafe', 'carbonato_calcio'];
  const r = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 70 }, { id: 'borra_cafe', p: 30 }], sKey: SK, allowedIds: allowed });
  r.recipe.forEach((x) => assert.ok(allowed.includes(x.id), x.id));
});

test('receta sin problemas: status ok y no propone cambios', () => {
  const plan = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 70 }, { id: 'borra_cafe', p: 30 }], sKey: SK });
  const again = A.planCorrections({ recipe: plan.recipe, sKey: SK });
  if (!plan.issuesAfter.length) {
    assert.equal(again.status, 'ok');
    assert.deepEqual(again.steps, []);
  }
});

test('determinista', () => {
  const args = { recipe: [{ id: 'paja_trigo', p: 60 }, { id: 'borra_cafe', p: 40 }], sKey: SK };
  assert.deepEqual(A.planCorrections(args), A.planCorrections(args));
});

test('nota de modelo presente: no se presenta como medición', () => {
  const r = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 100 }], sKey: SK });
  assert.match(r.note, /sin validación de campo/);
});

test('suggestSubstitutes: insumo ausente de la receta', () => {
  const r = A.suggestSubstitutes({ recipe: [{ id: 'paja_trigo', p: 100 }], sKey: SK, removeId: 'kikuyo' });
  assert.equal(r.status, 'not_in_recipe');
});

test('suggestSubstitutes: opciones sin críticos, sin el insumo retirado, compatibles', () => {
  const recipe = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 15 }, { id: 'carbonato_calcio', p: 5 }];
  const r = A.suggestSubstitutes({ recipe, sKey: SK, removeId: 'paja_trigo', limit: 4 });
  assert.equal(r.status, 'ok');
  assert.ok(r.options.length > 0 && r.options.length <= 4);
  r.options.forEach((o) => {
    assert.ok(!o.recipe.some((x) => x.id === 'paja_trigo'));
    assert.ok(!o.issues.some((i) => i.severity === 'error'));
    assert.deepEqual(codes(analyze(o.recipe, SK)), o.issues.map((i) => i.code).sort());
  });
});

test('suggestSubstitutes respeta allowedIds', () => {
  const recipe = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 15 }, { id: 'carbonato_calcio', p: 5 }];
  const allowed = ['salvado_trigo', 'carbonato_calcio', 'paja_avena', 'paja_cebada'];
  const r = A.suggestSubstitutes({ recipe, sKey: SK, removeId: 'paja_trigo', allowedIds: allowed });
  r.options.forEach((o) => o.recipe.forEach((x) => assert.ok(allowed.includes(x.id), x.id)));
});

test('el plan nunca pasa carbonato de 1 % ni yeso de 2 %', () => {
  const r = A.planCorrections({ recipe: [{ id: 'paja_trigo', p: 85 }, { id: 'salvado_trigo', p: 15 }], sKey: SK, allowedIds: ['paja_trigo', 'salvado_trigo', 'carbonato_calcio', 'yeso'] });
  r.recipe.forEach((x) => { if (A.KB_ADDITIVE_MAX_PCT[x.id]) assert.ok(x.p <= A.KB_ADDITIVE_MAX_PCT[x.id], `${x.id} ${x.p}`); });
});

test('topes KB: el generador y el asesor usan el mismo mapa', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, 'simulador-app.jsx'), 'utf8');
  const m = src.match(/const KB_ADDITIVE_MAX_PCT=(\{[^}]*\})/);
  assert.ok(m);
  assert.deepEqual(Function(`return ${m[1]}`)(), A.KB_ADDITIVE_MAX_PCT);
  assert.equal(require('./perito-scenarios.js').SEED_CARBONATE_PCT, A.KB_ADDITIVE_MAX_PCT.carbonato_calcio);
});

test('solo Bodega: no sube insumos sin existencias ni los usa como donante', () => {
  const p = A.planCorrections({ recipe: [{ id: 'aserrin_roble', p: 79 }, { id: 'salvado_trigo', p: 21 }], sKey: 'shiitake', allowedIds: ['salvado_trigo'] });
  for (const st of p.steps) {
    if (st.id === 'aserrin_roble') assert.ok(st.to <= st.from, st.text);
    if (st.donor?.id === 'aserrin_roble') assert.ok(st.donor.to <= st.donor.from, st.text);
  }
  const tot = p.recipe.reduce((s, r) => s + r.p, 0);
  assert.ok(Math.abs(tot - 100) < 0.5, String(tot));
});

test('suggestPurchases: inclusión ≤30 %, conserva la receta y da kg del lote', () => {
  const r = A.suggestPurchases({ recipe: [{ id: 'aserrin_alamo', p: 100 }], sKey: 'shiitake', stockIds: ['aserrin_alamo'], batchDryKg: 3 });
  assert.equal(r.status, 'ok');
  assert.ok(r.options.length > 0 && r.options.length <= 3);
  for (const o of r.options) {
    assert.ok(o.pct <= 30);
    assert.ok(o.recipe.some((x) => x.id === 'aserrin_alamo'));
    assert.ok(o.resolves.length > 0 || o.ebGain >= 3);
    assert.ok(Math.abs(o.kg - o.pct * 3 / 100) < 0.01);
  }
});

test('suggestPurchases: compra combinada resuelve lo que queda pendiente', () => {
  const r = A.suggestPurchases({ recipe: [{ id: 'aserrin_alamo', p: 100 }], sKey: 'shiitake', stockIds: ['aserrin_alamo'], batchDryKg: 3 });
  const withPair = r.options.filter((o) => o.pair);
  assert.ok(withPair.length > 0);
  for (const o of withPair) {
    assert.ok(o.pair.pending.length < o.pending.length);
    assert.ok(o.pair.second.pct <= 30 && o.pair.firstPct <= 30);
    assert.ok(o.pair.recipe.some((x) => x.id === o.id) && o.pair.recipe.some((x) => x.id === o.pair.second.id));
  }
});

// ── assessRobustness ──
const { SPP } = require('./substrate-catalog.js');
const GRIS = 'p_ostreatus_gris';
const BALANCED = [
  { id: 'paja_trigo', p: 25 }, { id: 'rastrojo_maiz', p: 30 }, { id: 'salvado_trigo', p: 14 },
  { id: 'cascarilla_arroz', p: 10 }, { id: 'borra_cafe', p: 5 }, { id: 'yeso', p: 2 }, { id: 'tusa_maiz', p: 14 },
];
// Receta con C:N exactamente en el máximo de la especie: paja + salvado, bisección sobre el salvado.
const edgeRecipe = () => {
  const cnMax = SPP[GRIS].cn_optimal.max;
  const at = (s) => [{ id: 'paja_trigo', p: 98 - s }, { id: 'salvado_trigo', p: s }, { id: 'yeso', p: 2 }];
  let lo = 2, hi = 19.9;
  for (let i = 0; i < 40; i += 1) {
    const mid = (lo + hi) / 2;
    if (analyze(at(mid), GRIS).cn > cnMax) lo = mid; else hi = mid;
  }
  return at((lo + hi) / 2);
};

test('assessRobustness: misma seed, mismo resultado; otra seed, distinto', () => {
  const a = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 7 });
  const b = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 7 });
  const c = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 8 });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.eb, c.eb);
});

test('assessRobustness: receta equilibrada sale robusta o sensible, con P10 <= P50 <= P90', () => {
  const r = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 1 });
  assert.equal(r.status, 'ok');
  assert.ok(['robusta', 'sensible'].includes(r.verdict), r.verdict);
  assert.ok(r.pError < 0.05, String(r.pError));
  assert.ok(r.eb.p10 <= r.eb.p50 && r.eb.p50 <= r.eb.p90);
  assert.ok(r.samples >= 100);
  assert.match(r.note, /sin validar en campo/);
});

test('assessRobustness: receta con C:N justo en el limite muestra ese problema con frecuencia alta', () => {
  const edge = edgeRecipe();
  assert.ok(Math.abs(analyze(edge, GRIS).cn - SPP[GRIS].cn_optimal.max) < 0.05);
  const r = A.assessRobustness({ recipe: edge, sKey: GRIS, seed: 3 });
  const cnHigh = r.problems.find((p) => p.code === 'cn_high');
  assert.ok(cnHigh && cnHigh.pct >= 25, JSON.stringify(r.problems));
  const bal = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 3 });
  assert.ok(cnHigh.pct > (bal.problems.find((p) => p.code === 'cn_high')?.pct || 0));
});

test('assessRobustness: receta con error de fondo sale fragil y lo reporta en baselineIssues', () => {
  const r = A.assessRobustness({ recipe: [{ id: 'paja_trigo', p: 70 }, { id: 'borra_cafe', p: 30 }], sKey: GRIS, seed: 1 });
  assert.equal(r.verdict, 'frágil');
  assert.ok(r.pError >= 0.25);
  assert.ok(r.baselineIssues.includes('supp_over'));
});

test('assessRobustness: insumos estimados dan mas dispersion de EB que medidos', () => {
  const withProv = (kind) => INGS.map((g) => (BALANCED.some((r) => r.id === g.id) && g.cn > 0
    ? { ...g, tags: [], compositionStatus: undefined, provenance: { version: 1, sources: {}, claims: [{ fields: ['cn', 'n', 'c'], sourceIds: [], confidence: 'low', method: kind }] } }
    : g));
  const spread = (kind) => {
    const r = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, ings: withProv(kind), spp: SPP, seed: 5 });
    return r.eb.p90 - r.eb.p10;
  };
  assert.ok(spread('estimated') > spread('measured'), `${spread('estimated')} vs ${spread('measured')}`);
});

test('compositionProvenance: estimada / medida / catalogo segun marcas del catalogo', () => {
  const byId = (id) => INGS.find((g) => g.id === id);
  assert.equal(A.compositionProvenance(byId('pellets_weber_hickory')), 'estimada');
  assert.equal(A.compositionProvenance(byId('kikuyo')), 'estimada');
  assert.equal(A.compositionProvenance(byId('paja_trigo')), 'catalogo');
  assert.equal(A.compositionProvenance({ id: 'x', provenance: { claims: [{ fields: ['cn'], method: 'measured' }] } }), 'medida');
});

test('assessRobustness: identifica el insumo mas influyente y cabe en el presupuesto de tiempo', () => {
  const t = Date.now();
  const r = A.assessRobustness({ recipe: BALANCED, sKey: GRIS, seed: 1 });
  assert.ok(Date.now() - t < 300, `${Date.now() - t} ms`);
  assert.ok(r.mostInfluential && BALANCED.some((x) => x.id === r.mostInfluential.id));
  assert.equal(r.influence[0].id, r.mostInfluential.id);
});

test('assessRobustness: receta vacia devuelve status empty', () => {
  assert.equal(A.assessRobustness({ recipe: [], sKey: GRIS }).status, 'empty');
});

test('shiitake con solo madera como denso no marca anaerobiosis (H-A, como analyze)', () => {
  const D = require('./substrate-diagnosis.js');
  const wood = [{ id: 'aserrin_roble', p: 80 }, { id: 'salvado_trigo', p: 18 }, { id: 'yeso', p: 2 }];
  const an = analyze(wood, 'shiitake');
  assert.equal(an.woodOnlyDense, true);
  assert.ok(!codes(an).includes('anaerobic') && !codes(an).includes('dense'));
  const diag = D.diagnose(an, 'shiitake');
  assert.ok(!diag.sugs.some((x) => /anaerobiosis|Estructura densa/.test(x.tx)));
  // Otra especie con la misma receta sigue avisando.
  const gris = analyze(wood, 'p_ostreatus_gris');
  assert.ok(!gris.woodOnlyDense);
});
