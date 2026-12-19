#!/usr/bin/env node
'use strict';
// Benchmark EXPLORATORIO del Perito contra EB publicadas (literature-eb-benchmark.json).
//
// Qué es: compara la predicción de EB de la versión actual del modelo y de
// variantes nombradas (hipótesis H-B) aplicadas en memoria, contra EB que
// reporta la literatura. Reporta por tratamiento y por estudio, y comprueba
// límites de deterioro fijados antes de evaluar.
//
// Qué NO es: validación. Son pocos tratamientos de pocos estudios, con cepas,
// procesos y denominadores distintos a los de Tenjo. No lee ni escribe
// ground-truth-fixtures.json y no satisface la compuerta perito:regression.
// Ninguna variante cambia producción: se evalúan sobre copias en memoria.
//
// Comparación entre revisiones (Paso 1a): `--baseline=<rev>` (deriva acumulada,
// p. ej. la línea base auditada dba6d399) y `--previous=<rev>` (paso a paso)
// corren el MISMO benchmark con el modelo de esa revisión (extraída con git
// archive, como perito-regression-report.js) y diffean error por tratamiento.
// Un tratamiento cuyo error sube más de LIMITS.maxTreatmentWorseningEB falla,
// salvo justificación explícita en literature-benchmark-justifications.json
// (id, maxDelta, reason, source; `against` opcional: baseline | previous).
//
// Uso: node perito-literature-benchmark.js [--file=<ruta>] [--json] [--allow-skipped]
//        [--baseline=<rev>] [--previous=<rev>] [--justifications=<ruta>]
//
// Salida: 0 evaluado · 1 benchmark ausente, vacío o inválido · 2 error de
// operación · 3 entradas no evaluables o resultados no finitos (salvo --allow-skipped)
// · 4 algún tratamiento empeora más del límite sin justificación explícita.

const fs = require('node:fs');
const path = require('node:path');
const catalog = require('./substrate-catalog.js');
const { analyze } = require('./substrate-analysis.js');
const scoring = require('./scoring.js');
const { evaluateFixture } = require('./ground-truth-regression.js');
const { flushFactor } = require('./flush-model.js');

const EXIT = { OK: 0, NO_BENCHMARK: 1, OPERATIONAL: 2, DIRTY: 3, WORSENED: 4 };
const HEADER = 'Benchmark exploratorio de literatura. No valida ni aprueba cambios.';
// Límites fijados antes de evaluar (diseño 2026-11-12, rev. 2 §5.3).
const LIMITS = { maxTreatmentWorseningEB: 5, maxOtherSpeciesPresetShiftEB: 5 };

const withOak = (ings) => ings.map((g) => (g.id === 'aserrin_roble' ? { ...g, c: 53.8, n: 0.48, cn: 53.8 / 0.48 } : g));

// Cada variante devuelve el análisis que produciría; nada se escribe en el catálogo.
// H-A (sin castigo de aireación para shiitake en madera) se aplicó a producción
// el 2026-11-15 (EB_MODEL_VERSION eb-heuristic-2) y forma parte de 'actual'.
const VARIANTS = {
  actual: { label: 'Versión actual (incluye H-A)', analyze: (recipe, sKey, ings) => analyze(recipe, sKey, ings) },
  // H-B aplicada al catálogo el 2026-12-05: hoy coincide con 'actual'; se conserva como control.
  'H-B': { label: 'H-B: roble con C 53,8 % y N 0,48 % (El Sebaaly 2024, ya en catálogo)', analyze: (recipe, sKey, ings) => analyze(recipe, sKey, withOak(ings)) },
};

// La banda que ve el usuario (recipeEBForecast sin historial), no la de analyze().
const visibleBand = (an, scoringMod = scoring) => scoringMod.scoreRecipe(an, { historyCalibration: null, __bridgeRecompute: true }).uncertainty.eb;

// Modelo de una revisión: catálogo, analyze, scoring y ajuste por oleadas de ESE
// árbol. `dir` es el directorio setas-os del árbol de trabajo o de una revisión
// materializada. Nunca cae a un catálogo de otra revisión: medir contra el
// catálogo equivocado da un número que parece válido y no lo es.
const loadModel = (dir) => {
  const need = (f) => { const p = path.join(dir, f); if (!fs.existsSync(p)) throw new Error(`${f} no existe en ${dir}`); return p; };
  const cat = require(need('substrate-catalog.js'));
  if (!cat.INGS || !cat.INGS.length || !cat.SPP) throw new Error(`substrate-catalog.js de ${dir}: SPP/INGS vacíos`);
  return {
    dir, ings: cat.INGS, spp: cat.SPP,
    analyze: require(need('substrate-analysis.js')).analyze,
    scoring: require(need('scoring.js')),
    flushFactor: require(need('flush-model.js')).flushFactor,
  };
};
const CURRENT = () => ({ dir: __dirname, ings: catalog.INGS, spp: catalog.SPP, analyze, scoring, flushFactor });

const parseArgs = (argv) => {
  const opts = { file: path.join(__dirname, 'literature-eb-benchmark.json'), json: false, allowSkipped: false, baselineRev: null, previousRev: null };
  for (const a of argv) {
    if (a.startsWith('--file=')) opts.file = path.resolve(a.slice(7));
    else if (a.startsWith('--baseline=')) opts.baselineRev = a.slice(11);
    else if (a.startsWith('--previous=')) opts.previousRev = a.slice(11);
    else if (a.startsWith('--justifications=')) opts.justificationsFile = path.resolve(a.slice(17));
    else if (a === '--json') opts.json = true;
    else if (a === '--allow-skipped') opts.allowSkipped = true;
    else throw new Error(`Argumento desconocido: ${a}`);
  }
  return opts;
};

const loadBenchmark = (file) => {
  if (!fs.existsSync(file)) return { error: 'benchmark ausente' };
  let raw;
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { return { error: 'JSON inválido' }; }
  const entries = Array.isArray(raw?.entries) ? raw.entries : null;
  if (!entries || !entries.length) return { error: 'benchmark vacío' };
  const trialStudies = new Map();
  const ids = new Set(), observations = new Set(), groups = new Map(), studies = new Map();
  const clean = x => typeof x === 'string' ? x.trim().toLowerCase() : '';
  for (const [index, e] of entries.entries()) {
    const id = clean(e?.id), study = clean(e?.study);
    const bad = reason => ({ error: `Fila ${index+1} (${id || 'sin id'}): ${reason}`, invalid: true });
    if (!id || ids.has(id)) return bad('identificador ausente o duplicado');
    ids.add(id);
    if (!study) return bad('estudio ausente');
    if (typeof e.useInMetrics !== 'boolean') return bad('useInMetrics debe ser booleano');
    if (e.reserved !== undefined && typeof e.reserved !== 'boolean') return bad('reserved debe ser booleano');
    const trial = clean(e.trialId ?? study);
    if (!trial) return bad('ensayo sin identificar');
    if (trialStudies.has(trial) && trialStudies.get(trial) !== e.study.trim()) return bad('ensayo con nombres de estudio distintos');
    trialStudies.set(trial, e.study.trim());
    const reserved = e.reserved === true;
    if (reserved && e.useInMetrics) return bad('una reserva no puede entrar en métricas');
    if (groups.has(trial) && groups.get(trial) !== reserved) return bad('reserva parcial del ensayo');
    if (studies.has(study) && studies.get(study) !== reserved) return bad('reserva parcial del estudio');
    groups.set(trial, reserved);
    studies.set(study, reserved);
    if (!e.useInMetrics) continue;
    if (!Array.isArray(e.recipe) || !e.recipe.length || e.recipe.some(r=>!clean(r?.id))) return bad('entrada incompleta');
    if (raw.requireStudyKeys && (!clean(e.trialId) || !clean(e.armId))) return bad('faltan claves de ensayo o brazo');
    if ((raw.requireStudyKeys || e.flushes != null) && (!Number.isInteger(e.flushes) || e.flushes < 1)) return bad('horizonte inválido');
    if (e.armId !== undefined && !clean(e.armId)) return bad('brazo sin identificar');
    // Older fixtures have no arm code. Sorting avoids counting permutations twice.
    const arm = clean(e.armId) || e.recipe.map(r=>[clean(r.id),Number(r.p)]).sort();
    const key = JSON.stringify([trial,arm,'EB',String(e.flushes ?? '').trim()]);
    if (observations.has(key)) return bad('observación duplicada en el mismo ensayo y horizonte');
    observations.add(key);
  }
  return { entries };
};

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

// Núcleo común: evalúa las entradas con useInMetrics contra un modelo (`model`)
// usando `analyzeFn(recipe, sKey, ings)`. Lo usan las variantes (modelo actual) y
// la comparación entre revisiones (modelo de la revisión base).
const evaluateRows = (entries, model, analyzeFn) => {
  const { ings, spp, scoring: sc, flushFactor: ff } = model;
  const rows = [];
  const unevaluable = [];
  for (const e of entries) {
    if (!e.useInMetrics) continue;
    const known = e.recipe.every((r) => ings.some((g) => g.id === r.id)) && spp[e.sKey];
    // Adaptador explícito y en memoria: ebReported → ebReal, solo para reutilizar evaluateFixture.
    const r = known ? evaluateFixture({ ...e, ebReal: e.ebReported }, {
      analyzeFn: (f) => analyzeFn(f.recipe, f.sKey, ings),
      scoreFn: (an) => visibleBand(an, sc),
    }) : { error: 'ingrediente-o-especie-desconocida' };
    if (r.error || !Number.isFinite(r.predictedEB) || !Number.isFinite(r.absErrorEB)) {
      unevaluable.push({ id: e.id, reason: r.error || 'resultado-no-finito' });
      continue;
    }
    const an = analyzeFn(e.recipe, e.sKey, ings);
    const band = visibleBand(an, sc);
    // Ajuste por oleadas cosechadas (flush-model.js) cuando el estudio las declara.
    const f = ff(e.sKey, e.flushes) ?? 1;
    const predicted = r.predictedEB * f;
    const low = Math.round(band.low * f), high = Math.round(band.high * f);
    rows.push({ id: e.id, sKey: e.sKey, flushes: e.flushes ?? null, study: e.study.trim(), reported: e.ebReported, predicted, error: Math.abs(predicted - e.ebReported),
      flushFactor: f, band: { low, high }, inBand: e.ebReported >= low && e.ebReported <= high });
  }
  return { rows, unevaluable };
};

// Orden dentro de cada estudio: de los pares de tratamientos del mismo estudio con EB
// reportada distinta, qué fracción conserva el orden en la predicción (empates de la
// predicción cuentan como fallo). Sin pares evaluables devuelve null; no sustituye al error.
const orderAgreement = (rows) => {
  const byStudy = Object.create(null);
  rows.forEach((r) => { (byStudy[r.study] = byStudy[r.study] || []).push(r); });
  let pairs = 0, agree = 0;
  for (const rs of Object.values(byStudy)) {
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
      const dr = rs[i].reported - rs[j].reported;
      if (dr === 0) continue;
      pairs++;
      if (dr * (rs[i].predicted - rs[j].predicted) > 0) agree++;
    }
  }
  return { pairs, agree, fraction: pairs ? agree / pairs : null };
};

const summarizeRows = ({ rows, unevaluable }) => {
  const byStudy = Object.create(null);
  rows.forEach((r) => { (byStudy[r.study] = byStudy[r.study] || []).push(r.error); });
  const studies = Object.entries(byStudy).map(([study, errors]) =>
    [study, { n: errors.length, meanAbsErrorEB: mean(errors) }]);
  const studyMean = (entries) => mean(entries.map(([, stats]) => stats.meanAbsErrorEB));
  const meanAbsErrorByStudyEB = studyMean(studies);
  const leaveOneStudyOut = studies.map(([study]) => {
    const remaining = studyMean(studies.filter(([name]) => name !== study));
    return { study, meanAbsErrorByStudyEB: remaining,
      deltaEB: remaining == null ? null : remaining - meanAbsErrorByStudyEB };
  });
  return {
    rows, unevaluable,
    meanSignedErrorEB: rows.every(r=>Number.isFinite(r.predicted)&&Number.isFinite(r.reported))
      ? mean(rows.map(r=>r.predicted-r.reported)) : null,
    meanBandWidthEB: rows.every(r=>Number.isFinite(r.band?.high)&&Number.isFinite(r.band?.low))
      ? mean(rows.map(r=>r.band.high-r.band.low)) : null,
    meanAbsErrorEB: mean(rows.map((r) => r.error)),
    maxAbsErrorEB: rows.length ? Math.max(...rows.map((r) => r.error)) : null,
    inBand: rows.filter((r) => r.inBand).length,
    order: orderAgreement(rows),
    byStudy: Object.fromEntries(studies), observationCount: rows.length, studyCount: studies.length,
    meanAbsErrorByStudyEB, leaveOneStudyOut,
  };
};

const evaluateVariant = (key, entries, ings) => {
  const v = VARIANTS[key];
  const model = { ...CURRENT(), ings };
  const out = summarizeRows(evaluateRows(entries, model, v.analyze));
  return { key, label: v.label, ...out };
};

// Una revisión completa: `file` es el benchmark; `model` viene de loadModel(dir).
// Siempre usa la variante 'actual' de ESA revisión (analyze sin hipótesis).
const evaluateRevision = (file, model) => {
  const loaded = loadBenchmark(file);
  if (loaded.error) throw new Error(loaded.error);
  return summarizeRows(evaluateRows(loaded.entries, model, (recipe, sKey, ings) => model.analyze(recipe, sKey, ings)));
};

// ── comparación por tratamiento contra una base ───────────────────────
const JUSTIFICATIONS_FILE = path.join(__dirname, 'literature-benchmark-justifications.json');
const isValidJustification = (j) => !!(j && typeof j.id === 'string' && j.id && Number.isFinite(j.maxDelta)
  && typeof j.reason === 'string' && j.reason.trim() && typeof j.source === 'string' && j.source.trim());
const loadJustifications = (file) => {
  if (!fs.existsSync(file)) return { justifications: [], invalid: [] };
  let raw;
  try { raw = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (_) { throw new Error(`${file}: JSON inválido`); }
  const list = Array.isArray(raw?.justifications) ? raw.justifications : [];
  const invalid = [];
  const justifications = [];
  list.forEach((j) => { if (isValidJustification(j)) justifications.push(j); else invalid.push(j); });
  return { justifications, invalid };
};

// Pura: compara filas actuales con filas de la base y aplica el límite.
const compareRows = (currentRows, baseRows, { label, rev, justifications = [] }) => {
  const currentIds = new Set(currentRows.map(r=>r.id));
  const baseById = new Map(baseRows.map((r) => [r.id, r]));
  const deltas = [];
  const notComparable = baseRows.filter(r=>!currentIds.has(r.id))
    .map(r=>({id:r.id,reason:'la revisión actual perdió esta fila'}));
  if (currentIds.size !== currentRows.length || baseById.size !== baseRows.length) {
    throw new Error('Identificadores duplicados al comparar revisiones');
  }
  currentRows.forEach((r) => {
    const b = baseById.get(r.id);
    if (!b) { notComparable.push({ id: r.id, reason: 'la base no evaluó este tratamiento' }); return; }
    deltas.push({ id: r.id, errorBefore: b.error, errorAfter: r.error, delta: r.error - b.error,
      predictedBefore: b.predicted, predictedAfter: r.predicted });
  });
  const worsened = deltas.filter((d) => d.delta > LIMITS.maxTreatmentWorseningEB);
  const justified = [];
  const unjustified = [];
  worsened.forEach((d) => {
    const j = justifications.filter(isValidJustification).find((x) => x.id === d.id && (!x.against || x.against === label) && d.delta <= x.maxDelta);
    if (j) justified.push({ ...d, reason: j.reason, source: j.source, maxDelta: j.maxDelta });
    else unjustified.push(d);
  });
  return { label, rev, deltas, worsened, justified, unjustified, notComparable };
};

// Presets de otras especies: cuánto movería su EB cada variante (H-B toca un insumo compartido).
const presetShifts = (key, ings) => Object.entries(catalog.PRESETS)
  .filter(([, p]) => p.s !== 'shiitake')
  .map(([id, p]) => {
    const before = analyze(p.i, p.s, ings);
    const after = VARIANTS[key].analyze(p.i, p.s, ings);
    return before && after ? { id, sKey: p.s, before: before.eb, after: after.eb, delta: after.eb - before.eb } : null;
  })
  .filter((x) => x && Math.abs(x.delta) > 1e-9);

const run = (opts) => {
  const loaded = loadBenchmark(opts.file);
  if (loaded.error) return { exit: loaded.invalid ? EXIT.DIRTY : EXIT.NO_BENCHMARK, error: loaded.error };
  const ings = catalog.INGS;
  const variants = Object.keys(VARIANTS).map((k) => evaluateVariant(k, loaded.entries, ings));
  const base = variants[0];
  variants.forEach((v) => {
    v.notComparable = compareRows(v.rows,base.rows,{}).notComparable;
    v.complete = !!v.rows.length && !v.unevaluable.length && !v.notComparable.length;
    const worse = v.rows.map((r) => {
      const b = base.rows.find((x) => x.id === r.id);
      return b ? { id: r.id, delta: r.error - b.error } : null;
    }).filter((x) => x && x.delta > LIMITS.maxTreatmentWorseningEB);
    const shifts = presetShifts(v.key, ings);
    const bigShifts = shifts.filter((s) => Math.abs(s.delta) > LIMITS.maxOtherSpeciesPresetShiftEB);
    v.limits = { treatmentsWorsened: worse, otherSpeciesPresetShifts: shifts, presetShiftsOverLimit: bigShifts,
      withinLimits: v.complete && !worse.length && !bigShifts.length };
  });
  const excluded = loaded.entries.filter((e) => !e.useInMetrics).map((e) => ({ id: e.id, reason: e.reserved ? 'Estudio reservado' : e.excludedReason || 'useInMetrics=false' }));
  const unevaluable = base.unevaluable;
  const dirty = variants.some(v=>!v.complete);
  const counts = { total: loaded.entries.length, excluded: excluded.length, evaluated: base.rows.length,
    failed: unevaluable.length, reserved: loaded.entries.filter(e=>e.reserved).length };

  // Comparación entre revisiones: cada base trae su modelo ya cargado.
  const { justifications, invalid } = loadJustifications(opts.justificationsFile || JUSTIFICATIONS_FILE);
  const comparisons = (opts.baselines || []).map((b) => {
    const rev = summarizeRows(evaluateRows(loaded.entries, b.model, (recipe, sKey, ings) => b.model.analyze(recipe, sKey, ings)));
    const cmp = compareRows(base.rows, rev.rows, { label: b.label, rev: b.rev, justifications });
    return { ...cmp, base: { meanAbsErrorEB: rev.meanAbsErrorEB, maxAbsErrorEB: rev.maxAbsErrorEB, inBand: rev.inBand, n: rev.rows.length, unevaluable: rev.unevaluable },
      current: { meanAbsErrorEB: base.meanAbsErrorEB, maxAbsErrorEB: base.maxAbsErrorEB, inBand: base.inBand, n: base.rows.length } };
  });
  const baseDirty = comparisons.some((c) => c.base.unevaluable.length || c.notComparable.length);
  const worsened = comparisons.some((c) => c.unjustified.length);

  let exit = EXIT.OK;
  if ((dirty || baseDirty) && !opts.allowSkipped) exit = EXIT.DIRTY;
  else if (worsened) exit = EXIT.WORSENED;
  return {
    exit, header: HEADER, counts, limits: LIMITS, excludedCount: excluded.length, excluded, unevaluable, variants,
    comparisons, invalidJustifications: invalid,
  };
};

const f1 = (x) => (x == null ? 'sin datos' : x.toFixed(1));
const render = (out) => {
  const c = out.counts;
  const lines = [out.header, `Total ${c.total} · evaluadas ${c.evaluated} · fallidas ${c.failed} · excluidas ${c.excluded} (reservadas ${c.reserved})`, ''];
  for (const v of out.variants) {
    lines.push(v.label);
    if (!v.complete) lines.push('Comparación incompleta', ...[...v.notComparable,...v.unevaluable].map(r=>`  ${r.id} · ${r.reason}`));
    lines.push(`  Error firmado (predicción menos referencia) ${f1(v.meanSignedErrorEB)} pp · ancho medio de banda ${f1(v.meanBandWidthEB)} pp`);
    lines.push(`  ${v.observationCount} observaciones · ${v.studyCount} estudios · error medio por estudio ${f1(v.meanAbsErrorByStudyEB)} pp`);
    for (const x of v.leaveOneStudyOut) {
      lines.push(`    sin ${x.study} · media por estudio ${f1(x.meanAbsErrorByStudyEB)} · cambio ${f1(x.deltaEB)} pp`);
    }
    lines.push(`  error medio por caso ${f1(v.meanAbsErrorEB)} · máximo ${f1(v.maxAbsErrorEB)} · dentro de la banda visible ${v.inBand}/${v.rows.length}`);
    for (const r of v.rows) lines.push(`    ${r.id}: publicada ${r.reported} · predicha ${f1(r.predicted)} (${r.band.low}–${r.band.high}) · error ${f1(r.error)}`);
    if (v.order && v.order.pairs) lines.push(`  orden dentro de estudio: ${v.order.agree}/${v.order.pairs} pares (${f1(v.order.fraction * 100)} %)`);
    for (const [s, x] of Object.entries(v.byStudy)) lines.push(`    estudio ${s}: n=${x.n} · error medio ${f1(x.meanAbsErrorEB)}`);
    const l = v.limits;
    if (l.treatmentsWorsened.length) lines.push(`    empeora > ${out.limits.maxTreatmentWorseningEB} pts: ${l.treatmentsWorsened.map((x) => `${x.id} (+${f1(x.delta)})`).join(', ')}`);
    if (l.otherSpeciesPresetShifts.length) lines.push(`    mueve presets de otras especies: ${l.otherSpeciesPresetShifts.map((x) => `${x.id} ${x.delta >= 0 ? '+' : ''}${f1(x.delta)}`).join(', ')}`);
    lines.push(`    dentro de los límites fijados: ${l.withinLimits ? 'sí' : 'no'}`);
    lines.push('');
  }
  for (const c of out.comparisons || []) {
    lines.push(`Comparación vs ${c.label} (${c.rev}): error medio ${f1(c.current.meanAbsErrorEB)} (base ${f1(c.base.meanAbsErrorEB)}) · máximo ${f1(c.current.maxAbsErrorEB)} (base ${f1(c.base.maxAbsErrorEB)}) · dentro de banda ${c.current.inBand}/${c.current.n} (base ${c.base.inBand}/${c.base.n})`);
    for (const d of c.deltas) lines.push(`    ${d.id}: error ${f1(d.errorBefore)} → ${f1(d.errorAfter)} (${d.delta >= 0 ? '+' : ''}${f1(d.delta)})${d.delta > out.limits.maxTreatmentWorseningEB ? '  ▲ excede el límite' : ''}`);
    c.justified.forEach((d) => lines.push(`    justificado: ${d.id} +${f1(d.delta)} ≤ ${d.maxDelta} — ${d.reason} (${d.source})`));
    c.unjustified.forEach((d) => lines.push(`    ✗ SIN JUSTIFICAR: ${d.id} empeora +${f1(d.delta)} EB (límite ${out.limits.maxTreatmentWorseningEB})`));
    c.notComparable.forEach((d) => lines.push(`    ✗ NO COMPARABLE: ${d.id} — ${d.reason}`));
    c.base.unevaluable.forEach((d) => lines.push(`    ✗ la base no pudo evaluar ${d.id} (${d.reason})`));
    lines.push('');
  }
  if ((out.invalidJustifications || []).length) lines.push(`Justificaciones inválidas (sin id, maxDelta, reason o source) ignoradas: ${out.invalidJustifications.length}`);
  lines.push(`Excluidas de las métricas (${out.excludedCount}) · ${out.excluded.map((x) => `${x.id} — ${x.reason}`).join('; ')}`);
  if (out.unevaluable.length) lines.push(`NO EVALUABLES: ${out.unevaluable.map((x) => `${x.id} (${x.reason})`).join(', ')}`);
  return lines.join('\n');
};

// Materializa cada revisión pedida (git archive) y carga su modelo. Un fallo
// (revisión inexistente, árbol sin catálogo) es error operativo: nunca se cae a
// otro catálogo.
const materializeBaselines = (opts) => {
  const { materializeBaseline, resolveRev } = require('./perito-regression-report.js');
  const handles = [];
  const baselines = [];
  for (const [label, requested] of [['baseline', opts.baselineRev], ['previous', opts.previousRev]]) {
    if (!requested) continue;
    const h = materializeBaseline(requested);
    handles.push(h);
    baselines.push({ label, rev: resolveRev(requested), model: loadModel(h.dir) });
  }
  return { baselines, cleanup: () => handles.forEach((h) => h.cleanup()) };
};

// Aggregate each domain independently. A study spanning two horizons counts
// once in the species total. No observations are borrowed across horizons.
const groupRows = (rows, key) => {
  const groups = new Map();
  for (const row of rows) {
    const value = key(row);
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(row);
  }
  return groups;
};

const publicMetrics = rows => {
  const s = summarizeRows({ rows });
  const groups = [...groupRows(rows, r => r.study).values()];
  const studyAverage = metric => mean(groups.map(group => mean(group.map(metric))));
  return {
    n: s.observationCount, studies: s.studyCount, mae: s.meanAbsErrorEB,
    studyMae: s.meanAbsErrorByStudyEB, signed: s.meanSignedErrorEB, width: s.meanBandWidthEB,
    inBand: s.inBand, pairs: s.order.pairs, agree: s.order.agree,
    maxAbsError: s.maxAbsErrorEB,
    studySigned: studyAverage(r => r.predicted - r.reported),
    studyWidth: studyAverage(r => r.band.high - r.band.low),
    // Descriptive inclusion fraction, with equal weight for each study.
    studyCoverage: studyAverage(r => Number(r.inBand)),
  };
};

// Only aggregate data for the active model go into the offline UI.
const publicSummary = file => {
  const out = run({file});
  if (out.exit !== EXIT.OK) throw Error(out.error || 'Evaluación bibliográfica incompleta');
  const rows = out.variants[0].rows;
  if (rows.some(r => ![r.predicted, r.reported, r.error, r.band.low, r.band.high,
    r.band.high - r.band.low].every(Number.isFinite) || r.band.low > r.band.high)) {
    throw Error('Resultados o bandas inválidos en el resumen público');
  }
  const species = groupRows(rows, r => r.sKey);
  return Object.fromEntries([...species].map(([key, subset]) => {
    const horizons = groupRows(subset, r => String(r.flushes ?? 'unknown'));
    const byHorizon = Object.fromEntries([...horizons].map(([h, group]) => [h, publicMetrics(group)]));
    return [key, { ...publicMetrics(subset), byHorizon }];
  }));
};

if (require.main === module) {
  let out;
  let opts;
  let mat = { baselines: [], cleanup: () => {} };
  try {
    opts = parseArgs(process.argv.slice(2));
    mat = materializeBaselines(opts);
    out = run({ ...opts, baselines: mat.baselines });
  } catch (e) { mat.cleanup(); console.error(e.message); process.exit(EXIT.OPERATIONAL); }
  mat.cleanup();
  if (out.error) { if (opts.json) console.log(JSON.stringify(out)); else console.error(`${HEADER}\n${out.error} — nada que comparar.`); process.exit(out.exit); }
  console.log(opts.json ? JSON.stringify(out, null, 2) : render(out));
  process.exit(out.exit);
}

module.exports = {
  orderAgreement, summarizeRows, publicSummary,
  run, render, loadBenchmark, loadModel, evaluateRevision, compareRows, loadJustifications,
  VARIANTS, LIMITS, EXIT, HEADER,
};
