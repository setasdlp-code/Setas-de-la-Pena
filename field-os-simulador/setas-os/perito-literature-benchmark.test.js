'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const B = require('./perito-literature-benchmark.js');

const tmp = (content) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lit-')), 'b.json');
  if (content !== undefined) fs.writeFileSync(f, typeof content === 'string' ? content : JSON.stringify(content));
  return f;
};
const entry = (extra = {}) => ({ id: 'e1', study: 'S', sKey: 'shiitake', recipe: [{ id: 'aserrin_roble', p: 80 }, { id: 'salvado_trigo', p: 20 }], ebReported: 60, useInMetrics: true, ...extra });

test('benchmark ausente, vacío o inválido sale con 1, nunca con 0', () => {
  assert.equal(B.run({ file: tmp() }).exit, B.EXIT.NO_BENCHMARK);
  assert.equal(B.run({ file: tmp({ entries: [] }) }).exit, B.EXIT.NO_BENCHMARK);
  assert.equal(B.run({ file: tmp('{no') }).exit, B.EXIT.NO_BENCHMARK);
});

test('una entrada no evaluable ensucia la corrida salvo que se acepte explícitamente', () => {
  const file = tmp({ entries: [entry(), entry({ id: 'e2', recipe: [{ id: 'no_existe', p: 100 }] })] });
  const out = B.run({ file });
  assert.equal(out.exit, B.EXIT.DIRTY);
  assert.deepEqual(out.unevaluable.map((x) => x.id), ['e2']);
  assert.equal(B.run({ file, allowSkipped: true }).exit, B.EXIT.OK);
});

test('las exclusiones declaradas se reportan y no entran en las métricas', () => {
  const out = B.run({ file: tmp({ entries: [entry(), entry({ id: 'z', useInMetrics: false, excludedReason: 'denominador' })] }) });
  assert.equal(out.exit, B.EXIT.OK);
  assert.deepEqual(out.excluded, [{ id: 'z', reason: 'denominador' }]);
  assert.equal(out.variants[0].rows.length, 1);
});

test('la cobertura usa la banda visible de scoring', () => {
  const out = B.run({ file: tmp({ entries: [entry()] }) });
  const scoring = require('./scoring.js');
  const { analyze } = require('./substrate-analysis.js');
  const band = scoring.scoreRecipe(analyze(entry().recipe, 'shiitake'), { historyCalibration: null, __bridgeRecompute: true }).uncertainty.eb;
  assert.deepEqual(out.variants[0].rows[0].band, { low: band.low, high: band.high });
});

test('el benchmark del repo: Zhou incluida, H-B ya aplicada a producción', () => {
  const out = B.run({ file: path.join(__dirname, 'literature-eb-benchmark.json') });
  assert.equal(out.exit, B.EXIT.OK);
  // Zhou 2025 entra en métricas desde 2026-12-05: mismo denominador (sustrato seco).
  assert.ok(!out.excluded.some((x) => x.id.startsWith('zhou2025')));
  const hb = out.variants.find((v) => v.key === 'H-B');
  // H-B se aplicó al catálogo el 2026-12-05 y nameko_balanceado se reformuló: ya no desplaza presets.
  assert.equal(hb.limits.withinLimits, true);
  // Con ajuste por oleadas (flush-model.js) H-B no empeora ningún tratamiento.
  assert.deepEqual(hb.limits.treatmentsWorsened, []);
  assert.ok(out.header.includes('No valida'));
});

test('las variantes no modifican el catálogo de producción', () => {
  const cat = require('./substrate-catalog.js');
  const before = JSON.stringify(cat.INGS.find((g) => g.id === 'aserrin_roble'));
  B.run({ file: path.join(__dirname, 'literature-eb-benchmark.json') });
  assert.equal(JSON.stringify(cat.INGS.find((g) => g.id === 'aserrin_roble')), before);
});

// ── Paso 1a: comparación contra una revisión fija ─────────────────────
// El benchmark ya comparaba variantes dentro del mismo checkout; no comparaba
// entre revisiones. Estas pruebas fijan el contrato de la comparación.
const { execFileSync } = require('node:child_process');
const REAL = path.join(__dirname, 'literature-eb-benchmark.json');
const currentModel = () => B.loadModel(__dirname);
// Base "perfecta": predice la EB publicada de cada tratamiento. Cualquier error del
// modelo actual mayor que LIMITS.maxTreatmentWorseningEB cuenta como empeoramiento, así
// que la compuerta se ejerce sin depender de cuánto yerra un tratamiento concreto.
const perfectModel = () => {
  const m = currentModel();
  const published = new Map(JSON.parse(fs.readFileSync(REAL, 'utf8')).entries
    .filter((e) => e.useInMetrics).map((e) => [JSON.stringify(e.recipe.map((r) => [r.id, r.p]).sort()), e.ebReported]));
  return { ...m, flushFactor: () => 1, analyze: (recipe, sKey, ings) => {
    const an = m.analyze(recipe, sKey, ings);
    const key = JSON.stringify(recipe.map((r) => [r.id, r.p]).sort());
    return an && { ...an, eb: published.has(key) ? published.get(key) : an.eb };
  } };
};
const justFile = (justifications) => tmp({ schema: 'setas.literature-benchmark-justifications.v1', justifications });

test('compareRows marca como empeorado todo tratamiento que sube más de 5 EB de error', () => {
  const cur = [{ id: 'a', error: 12 }, { id: 'b', error: 5.9 }, { id: 'c', error: 1 }];
  const base = [{ id: 'a', error: 6 }, { id: 'b', error: 1 }, { id: 'c', error: 4 }];
  const c = B.compareRows(cur, base, { label: 'baseline', rev: 'abc1234', justifications: [] });
  assert.deepEqual(c.deltas.map((d) => [d.id, Math.round(d.delta * 10) / 10]), [['a', 6], ['b', 4.9], ['c', -3]]);
  assert.deepEqual(c.worsened.map((d) => d.id), ['a']);       // > 5
  assert.deepEqual(c.unjustified.map((d) => d.id), ['a']);
});

test('una justificación explícita admite el empeoramiento hasta su maxDelta, no más', () => {
  const cur = [{ id: 'a', error: 12 }];
  const base = [{ id: 'a', error: 6 }];
  const ok = B.compareRows(cur, base, { label: 'baseline', rev: 'r', justifications: [{ id: 'a', maxDelta: 7, reason: 'colapso por N alto', source: 'peritaje §3' }] });
  assert.equal(ok.unjustified.length, 0);
  assert.equal(ok.justified[0].reason, 'colapso por N alto');
  const tooMuch = B.compareRows(cur, base, { label: 'baseline', rev: 'r', justifications: [{ id: 'a', maxDelta: 5.5, reason: 'x', source: 'y' }] });
  assert.deepEqual(tooMuch.unjustified.map((d) => d.id), ['a']);
});

test('una justificación sin motivo o sin fuente no cuenta', () => {
  const cur = [{ id: 'a', error: 12 }];
  const base = [{ id: 'a', error: 6 }];
  for (const j of [{ id: 'a', maxDelta: 9 }, { id: 'a', maxDelta: 9, reason: 'x' }, { id: 'a', maxDelta: 9, source: 'y' }]) {
    assert.deepEqual(B.compareRows(cur, base, { label: 'baseline', rev: 'r', justifications: [j] }).unjustified.map((d) => d.id), ['a']);
  }
});

test('una justificación puede limitarse a una base (baseline o previous)', () => {
  const cur = [{ id: 'a', error: 12 }];
  const base = [{ id: 'a', error: 6 }];
  const j = [{ id: 'a', maxDelta: 9, reason: 'r', source: 's', against: 'baseline' }];
  assert.equal(B.compareRows(cur, base, { label: 'baseline', rev: 'r', justifications: j }).unjustified.length, 0);
  assert.equal(B.compareRows(cur, base, { label: 'previous', rev: 'r', justifications: j }).unjustified.length, 1);
});

test('un tratamiento que la base no pudo evaluar no se compara en silencio', () => {
  const c = B.compareRows([{ id: 'a', error: 1 }, { id: 'n', error: 1 }], [{ id: 'a', error: 1 }], { label: 'baseline', rev: 'r', justifications: [] });
  assert.deepEqual(c.notComparable.map((d) => d.id), ['n']);
});

test('run con la misma revisión como base: deltas cero y exit OK', () => {
  const out = B.run({ file: REAL, baselines: [{ label: 'baseline', rev: 'self', model: currentModel() }] });
  assert.equal(out.exit, B.EXIT.OK);
  const cmp = out.comparisons[0];
  assert.ok(cmp.deltas.length >= 4);
  assert.ok(cmp.deltas.every((d) => Math.abs(d.delta) < 1e-9));
  assert.deepEqual(cmp.unjustified, []);
});

test('run falla (exit WORSENED) si un tratamiento empeora > 5 EB sin justificación', () => {
  const out = B.run({ file: REAL, justificationsFile: justFile([]), baselines: [{ label: 'baseline', rev: 'perfecta', model: perfectModel() }] });
  assert.equal(out.exit, B.EXIT.WORSENED);
  assert.ok(out.comparisons[0].unjustified.length > 0, 'ningún tratamiento marcado como empeorado');
});

test('run pasa si cada empeoramiento > 5 está justificado, y lo reporta', () => {
  const out0 = B.run({ file: REAL, justificationsFile: justFile([]), baselines: [{ label: 'baseline', rev: 'perfecta', model: perfectModel() }] });
  const js = out0.comparisons[0].unjustified.map((d) => ({ id: d.id, maxDelta: Math.ceil(d.delta), reason: 'prueba', source: 'prueba' }));
  const out = B.run({ file: REAL, justificationsFile: justFile(js), baselines: [{ label: 'baseline', rev: 'perfecta', model: perfectModel() }] });
  assert.equal(out.exit, B.EXIT.OK);
  assert.equal(out.comparisons[0].justified.length, js.length);
});

test('dos bases a la vez (acumulada y paso a paso) se reportan por separado', () => {
  const out = B.run({ file: REAL, justificationsFile: justFile([]), baselines: [
    { label: 'baseline', rev: 'self', model: currentModel() },
    { label: 'previous', rev: 'perfecta', model: perfectModel() },
  ] });
  assert.deepEqual(out.comparisons.map((c) => c.label), ['baseline', 'previous']);
  assert.equal(out.comparisons[0].unjustified.length, 0);
  assert.ok(out.comparisons[1].unjustified.length > 0);
  assert.equal(out.exit, B.EXIT.WORSENED);
});

test('sin bases el comportamiento previo no cambia (sin comparisons)', () => {
  const out = B.run({ file: REAL });
  assert.equal(out.exit, B.EXIT.OK);
  assert.deepEqual(out.comparisons, []);
});

// Línea base auditada: main dba6d399. Si el árbol de trabajo no trae esa
// revisión (clon superficial), la prueba se omite en vez de pasar en falso.
const hasRev = (rev) => { try { execFileSync('git', ['cat-file', '-e', `${rev}^{commit}`], { cwd: __dirname, stdio: 'ignore' }); return true; } catch (_) { return false; } };
test('la línea base fija dba6d399 se reproduce exactamente (10,0 / 18,0 / 2 de 4)', { skip: !hasRev('dba6d399') && 'revisión dba6d399 no disponible en este clon' }, () => {
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'literature-benchmark-baseline-dba6d399.json'), 'utf8'));
  const { materializeBaseline } = require('./perito-regression-report.js');
  const handle = materializeBaseline('dba6d399');
  try {
    const rows = B.evaluateRevision(REAL, B.loadModel(handle.dir));
    assert.equal(rows.rows.length, ref.treatments.length);
    ref.treatments.forEach((t) => {
      const r = rows.rows.find((x) => x.id === t.id);
      assert.ok(r, `falta ${t.id}`);
      assert.ok(Math.abs(r.error - t.error) < 1e-3, `${t.id}: ${r.error} vs ${t.error}`);
      assert.ok(Math.abs(r.predicted - t.predicted) < 1e-3, `${t.id} predicha`);
    });
    assert.ok(Math.abs(rows.meanAbsErrorEB - ref.meanAbsErrorEB) < 1e-3);
    assert.ok(Math.abs(rows.maxAbsErrorEB - ref.maxAbsErrorEB) < 1e-3);
    assert.equal(rows.inBand, ref.inBand);
  } finally { handle.cleanup(); }
});

test('orderAgreement: cuenta pares del mismo estudio que conservan el orden publicado', () => {
  const { orderAgreement } = require('./perito-literature-benchmark.js');
  const rows = [
    { study: 'A', reported: 50, predicted: 60 },
    { study: 'A', reported: 60, predicted: 70 }, // orden conservado
    { study: 'A', reported: 70, predicted: 55 }, // invierte respecto de los otros dos
    { study: 'B', reported: 80, predicted: 10 }, // estudio sin par: no cuenta
  ];
  const o = orderAgreement(rows);
  assert.equal(o.pairs, 3);
  assert.equal(o.agree, 1);
  assert.equal(orderAgreement([rows[3]]).fraction, null);
});

test('la entrada de Xu 2020 queda fuera de las métricas y dice por qué', () => {
  const b = JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, 'literature-eb-benchmark.json'), 'utf8'));
  const xu = b.entries.find((e) => /^xu2020/.test(e.id));
  assert.ok(xu);
  assert.equal(xu.useInMetrics, false);
  assert.ok(xu.excludedReason);
});

test('la ponderación por estudio conserva la media al duplicar un estudio completo', () => {
  const rows = [{ study: 'A', error: 2 }, { study: 'A', error: 6 }, { study: 'B', error: 10 }];
  const summary = B.summarizeRows({ rows });
  assert.equal(summary.meanAbsErrorEB, 6);
  assert.equal(summary.meanAbsErrorByStudyEB, 7);
  assert.deepEqual(summary.leaveOneStudyOut, [
    { study: 'A', meanAbsErrorByStudyEB: 10, deltaEB: 3 },
    { study: 'B', meanAbsErrorByStudyEB: 4, deltaEB: -3 },
  ]);
  const reverse = B.summarizeRows({ rows: [...rows].reverse() });
  assert.equal(reverse.meanAbsErrorEB, 6);
  assert.equal(reverse.meanAbsErrorByStudyEB, 7);
  const duplicated = B.summarizeRows({ rows: rows.concat(rows.slice(0, 2)) });
  assert.equal(duplicated.meanAbsErrorByStudyEB, 7);
  assert.notEqual(duplicated.meanAbsErrorEB, 6);
});

test('sin estudios elegibles las medias son nulas y el informe indica sin datos', () => {
  const out = B.run({ file: tmp({ entries: [entry({ useInMetrics: false })] }) });
  assert.equal(out.variants[0].meanAbsErrorEB, null);
  assert.equal(out.variants[0].meanAbsErrorByStudyEB, null);
  assert.match(B.render(out), /error medio por estudio sin datos/);
});

test('la integridad no se puede omitir con allowSkipped',()=>{
  for(const change of [{id:' e1 '},{study:' '},{useInMetrics:'false'},{id:'other'},{id:'alias',recipe:entry().recipe.reverse()}]){
    const file=tmp({entries:[entry(),entry({id:'e2',...change})]});
    const res=B.run({file,allowSkipped:true});
    assert.equal(res.exit,B.EXIT.DIRTY);
    assert.ok(res.error);
  }
  assert.throws(()=>B.compareRows([{id:'a'},{id:'a'}],[],{}),/duplicados/);
});

test('la reserva separa estudios completos y mantiene el denominador visible',()=>{
  const reserved=entry({id:'r',study:'R',reserved:true,useInMetrics:false});
  const out=B.run({file:tmp({entries:[entry(),reserved]})});
  assert.deepEqual(out.counts,{total:2,evaluated:1,failed:0,excluded:1,reserved:1});
  assert.deepEqual(Object.keys(out.variants[0].byStudy),['S']);
  for(const extra of [{study:'S'},{useInMetrics:true}]){
    assert.equal(B.run({file:tmp({entries:[entry(),{...reserved,...extra}]})}).exit,B.EXIT.DIRTY);
  }
});

test('perder una observación invalida la comparación aunque mejore la media',()=>{
  assert.equal(B.compareRows([],[{id:'missing'}],{}).notComparable[0].id,'missing');
  const old=B.VARIANTS['H-B'].analyze;
  try{
    B.VARIANTS['H-B'].analyze=()=>null;
    const out=B.run({file:REAL});
    const variant=out.variants.find(v=>v.key==='H-B');
    assert.equal(out.exit,B.EXIT.DIRTY);
    assert.equal(variant.complete,false);
    assert.equal(variant.limits.withinLimits,false);
    assert.equal(variant.notComparable.length,4);
    assert.match(B.render(out),/Comparación incompleta/);
  }finally{ B.VARIANTS['H-B'].analyze=old; }
});

test('dirección, ancho y resumen público se calculan solo sobre datos evaluables',()=>{
  const report=B.publicSummary(REAL).shiitake;
  assert.equal(report.signed.toFixed(2),'-0.91');
  assert.equal(report.width,27.75);
  assert.equal(report.inBand,4);
  assert.equal(report.n,4);
  assert.equal(report.studies,2);
  assert.equal(B.summarizeRows({rows:[]}).meanBandWidthEB,null);
  assert.equal(B.summarizeRows({rows:[]}).meanSignedErrorEB,null);
});

test('el catálogo publicado exige claves, horizonte y una sola etiqueta por ensayo',()=>{
  const raw=JSON.parse(fs.readFileSync(REAL,'utf8'));
  for(const change of [{armId:undefined},{trialId:undefined},{flushes:0},{flushes:undefined},{study:'alias'}]){
    const entries=raw.entries.map((e,i)=>i===0?{...e,...change}:e);
    assert.equal(B.run({file:tmp({...raw,entries})}).exit,B.EXIT.DIRTY);
  }
});

test('el resumen separa horizontes y cuenta cada estudio una vez por dominio', () => {
  const entries = [
    entry({ flushes: 1 }),
    entry({ id: 'b', flushes: 2 }),
    entry({ id: 'c', study: 'T', flushes: 2 }),
    entry({ id: 'd', study: 'U' }),
    entry({ id: 'e', study: 'V', flushes: 3, useInMetrics: false, reserved: true }),
  ];
  const report = B.publicSummary(tmp({ entries })).shiitake;
  assert.equal(report.n, 4);
  assert.equal(report.studies, 3);
  const h = report.byHorizon;
  assert.deepEqual(Object.keys(h), ['1', '2', 'unknown']);
  assert.deepEqual([h[1].studies, h[2].studies, h.unknown.studies], [1, 2, 1]);
  assert.deepEqual([h[1].n, h[2].n, h.unknown.n], [1, 2, 1]);
  assert.equal(h[1].studyCoverage, h[1].inBand);
  assert.equal(h[2].studyCoverage, h[2].inBand / 2);
  assert.equal(h[1].maxAbsError, h[1].mae);
  assert.equal('rows' in h[2], false);
});

test('el peso por estudio evita que repetir filas domine la inclusión, dirección y ancho', () => {
  const entries = [
    entry({ study: 'A', armId: 'a', flushes: 1 }),
    entry({ id: 'second', study: 'B', armId: 'b', flushes: 2, ebReported: 150 }),
  ];
  const first = B.publicSummary(tmp({ entries })).shiitake;
  const repeated = B.publicSummary(tmp({ entries: [...entries,
    { ...entries[0], id: 'third', armId: 'c' }] })).shiitake;
  for (const key of ['studyMae', 'studySigned', 'studyWidth', 'studyCoverage', 'maxAbsError']) {
    assert.equal(first[key], repeated[key]);
  }
  assert.notEqual(first.signed, repeated.signed);
  assert.equal(repeated.byHorizon[1].studies, 1);
  assert.equal(repeated.byHorizon[1].n, 2);
});
