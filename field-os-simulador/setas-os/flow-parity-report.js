#!/usr/bin/env node
'use strict';
// Paridad de los flujos reales entre revisiones.
//
// `perito:drift` compara presets individuales (analyze + score). No dice si el
// ranking que ve el usuario cambió. Este reporte ejecuta el código de producción de
// cada revisión por las dos rutas que lo producen (ver flow-parity-runtime.js):
//
//   A · runHybridRecipeSearch (simulador-app.js) → searchScenarios
//   B · puente del Perito en el Formulador (perito-scenarios-bridge.js)
//
// sobre casos fijos (flow-parity-cases.js) con inventario de catálogo y de
// bodega, e historial vacío y simulado, y diffea entre revisiones:
//   · el límite de Escenarios elegido (n de ranked / pareto / recommended) y su orden,
//   · los descartes (diagnostics.rejectionReasons y baselineFailures),
//   · la recomendación (recommended y best),
//   · el tratamiento (calcTreatment de esa revisión) de baseline, best y recomendados,
//   · score, status, desglose y confianza de ranking de cada Escenario.
//
// Dos bases: --baseline=<rev> (deriva acumulada, p. ej. dba6d399) y
// --previous=<rev> (paso a paso). Sale 0 solo con paridad exacta; con deriva
// imprime el diff y sale 2 (--allow-drift lo acepta, para cambios de
// comportamiento declarados, con el diff adjunto al PR). 4 = error operativo.
//
// No es validación contra campo: dice que el ranking se movió, no si acierta más.
//
// Uso: node flow-parity-report.js [--baseline=<rev>] [--previous=<rev>] [--quick]
//        [--only=<caso,caso>] [--json] [--allow-drift]
// El árbol de trabajo debe tener el bundle al día (node build.js): Flujo A lo ejecuta.

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const cases = require('./flow-parity-cases.js');
const runtime = require('./flow-parity-runtime.js');

const EXIT = { OK: 0, DRIFT: 2, OPERATIONAL: 4 };
const NOT_VALIDATION = 'Paridad de flujos entre revisiones. No es validación contra campo.';
const MAX_DIFF_LINES_PER_RUN = 12;

// ── resumen estable de un resultado de searchScenarios ───────────────
const r4 = (x) => (Number.isFinite(x) ? Math.round(x * 10000) / 10000 : x ?? null);
const recipeSig = (recipe) => (recipe || [])
  .map((r) => ({ id: r.id, p: r4(Number(r.p)) }))
  .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  .map((r) => `${r.id}:${r.p}`).join(' ');
const roundObj = (o) => (o && typeof o === 'object'
  ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? r4(v) : v])) : o ?? null);

const summarizeScenario = (sc, treatmentOf) => {
  if (!sc) return null;
  const ev = sc.evaluation || {};
  return {
    recipe: recipeSig(sc.recipe),
    type: sc.type ?? null,
    score: r4(ev.score), status: ev.status ?? null,
    rankingConfidenceScore: r4(ev.rankingConfidenceScore),
    breakdown: roundObj(ev.breakdown),
    dimensions: ev.dimensions ? Object.fromEntries(Object.entries(ev.dimensions).map(([k, v]) => [k, `${r4(v.score)}/${v.status}`])) : null,
    constraintFailures: (ev.constraintFailures || []).map((f) => (typeof f === 'string' ? f : f.code || JSON.stringify(f))).sort(),
    treatment: treatmentOf(sc.recipe),
  };
};

const summarizeResult = (res, treatmentOf) => {
  if (!res) return { empty: true };
  const rej = (res.diagnostics?.rejectionReasons || []).map((x) => `${x.code}=${x.count}`).sort();
  return {
    limits: { ranked: (res.ranked || []).length, pareto: (res.pareto || []).length, recommended: (res.recommended || []).length },
    explored: res.explored ?? null,
    noStock: !!res.noStock,
    baseline: summarizeScenario(res.baseline, treatmentOf),
    best: summarizeScenario(res.best, treatmentOf),
    recommended: (res.recommended || []).map((s) => summarizeScenario(s, treatmentOf)),
    ranked: (res.ranked || []).map((s) => summarizeScenario(s, treatmentOf)),
    paretoOrder: (res.pareto || []).map((s) => recipeSig(s.recipe)),
    rejection: rej,
    baselineFailures: [...(res.diagnostics?.baselineFailures || [])].sort(),
  };
};

// ── ejecutar todas las corridas de UNA revisión ──────────────────────
const runRevision = async (dir, { quick = false, only = null, today, runFilter = null }) => {
  const out = {};
  for (const run of cases.planRuns({ quick, only }).filter((r) => !runFilter || runFilter(r))) {
    const c = cases.CASES.find((x) => x.id === run.caseId);
    const rt = runtime.createRuntime(dir, { seedStorage: cases.seedFor(c, run.inventory, run.history, today) });
    const treatmentOf = (recipe) => {
      const an = rt.analyze(recipe, c.sKey, rt.catalog.INGS, rt.catalog.SPP);
      const t = an ? rt.optimizer.calcTreatment(an, c.sKey, rt.catalog.SPP) : null;
      return t ? t.col : null;
    };
    let result;
    if (run.flow === 'A') {
      const runA = runtime.loadFlowA(rt);
      result = runA({ targetKey: c.sKey, recipe: c.recipe, ingredients: rt.catalog.INGS, spp: rt.catalog.SPP, ...cases.stockInputsFor(c, run.inventory) });
    } else {
      const runB = runtime.loadFlowB(rt);
      result = await runB(c.recipe, c.sKey);
    }
    out[run.key] = summarizeResult(result, treatmentOf);
  }
  return out;
};

// ── diff ─────────────────────────────────────────────────────────────
const flatten = (v, prefix = '', acc = {}) => {
  if (v && typeof v === 'object') {
    const entries = Array.isArray(v) ? v.map((x, i) => [i, x]) : Object.entries(v);
    if (!entries.length) acc[prefix] = Array.isArray(v) ? '[]' : '{}';
    entries.forEach(([k, x]) => flatten(x, prefix ? `${prefix}.${k}` : String(k), acc));
  } else acc[prefix] = v;
  return acc;
};

// Pura: compara dos mapas { clave de corrida → resumen }.
const diffRuns = (current, base) => {
  const diffs = [];
  const keys = [...new Set([...Object.keys(current), ...Object.keys(base)])].sort();
  keys.forEach((key) => {
    if (!(key in base)) { diffs.push({ key, changes: [{ path: '(corrida)', before: null, after: 'nueva' }] }); return; }
    if (!(key in current)) { diffs.push({ key, changes: [{ path: '(corrida)', before: 'existía', after: null }] }); return; }
    const a = flatten(base[key]);
    const b = flatten(current[key]);
    const changes = [];
    [...new Set([...Object.keys(a), ...Object.keys(b)])].forEach((p) => {
      if (a[p] !== b[p]) changes.push({ path: p, before: a[p] ?? null, after: b[p] ?? null });
    });
    if (changes.length) diffs.push({ key, changes });
  });
  return { runs: keys.length, drifted: diffs.length, diffs };
};

// ── orquestación: una revisión por proceso hijo, en paralelo ─────────
const runChild = (dir, opts) => new Promise((resolve, reject) => {
  const args = [__filename, `--emit=${dir}`, `--today=${opts.today}`];
  if (opts.quick) args.push('--quick');
  if (opts.only) args.push(`--only=${opts.only.join(',')}`);
  const child = spawn(process.execPath, args, { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (d) => { stdout += d; });
  child.stderr.on('data', (d) => { stderr += d; });
  child.on('close', (code) => {
    if (code !== 0) return reject(new Error(`${dir}: ${stderr.trim().split('\n').slice(-3).join(' | ') || `exit ${code}`}`));
    try { resolve(JSON.parse(stdout)); } catch (e) { reject(new Error(`${dir}: salida no parseable (${e.message})`)); }
  });
});

const parseArgs = (argv) => {
  const o = { baselineRev: null, previousRev: null, quick: false, only: null, json: false, allowDrift: false, emit: null, today: null };
  argv.forEach((a) => {
    const [flag, ...rest] = a.split('=');
    const v = rest.join('=');
    if (flag === '--baseline') o.baselineRev = v;
    else if (flag === '--previous') o.previousRev = v;
    else if (flag === '--quick') o.quick = true;
    else if (flag === '--only') o.only = v.split(',').filter(Boolean);
    else if (flag === '--json') o.json = true;
    else if (flag === '--allow-drift') o.allowDrift = true;
    else if (flag === '--emit') o.emit = path.resolve(v);
    else if (flag === '--today') o.today = v;
    else o.unknown = (o.unknown || []).concat(a);
  });
  return o;
};

const render = (report) => {
  const L = [NOT_VALIDATION, `corridas por revisión: ${report.runs} (${report.quick ? 'rápido: núcleo, solo catálogo' : 'completo'})`, ''];
  report.comparisons.forEach((c) => {
    L.push(`vs ${c.label} (${c.rev}): ${c.drifted === 0 ? 'paridad exacta' : `${c.drifted} de ${c.runs} corridas con deriva`}`);
    c.diffs.forEach((d) => {
      L.push(`  ~ ${d.key}`);
      d.changes.slice(0, MAX_DIFF_LINES_PER_RUN).forEach((x) => L.push(`      ${x.path}: ${x.before} → ${x.after}`));
      if (d.changes.length > MAX_DIFF_LINES_PER_RUN) L.push(`      … y ${d.changes.length - MAX_DIFF_LINES_PER_RUN} cambio(s) más (usar --json)`);
    });
    L.push('');
  });
  return L.join('\n');
};

const main = async (argv) => {
  const opts = parseArgs(argv);
  if (opts.unknown) { process.stderr.write(`opción no reconocida: ${opts.unknown.join(', ')}\n`); return EXIT.OPERATIONAL; }
  const today = opts.today || new Date().toISOString().slice(0, 10);

  // Modo hijo: corre una revisión y emite su resumen en JSON.
  if (opts.emit) {
    try {
      process.stdout.write(JSON.stringify(await runRevision(opts.emit, { quick: opts.quick, only: opts.only, today })));
      return EXIT.OK;
    } catch (e) { process.stderr.write(`${e.stack || e.message}\n`); return EXIT.OPERATIONAL; }
  }

  if (!opts.baselineRev && !opts.previousRev) {
    process.stderr.write('Indicar --baseline=<rev> y/o --previous=<rev>.\n');
    return EXIT.OPERATIONAL;
  }
  const { materializeBaseline, resolveRev } = require('./perito-regression-report.js');
  const handles = [];
  try {
    const bases = [];
    for (const [label, rev] of [['baseline', opts.baselineRev], ['previous', opts.previousRev]]) {
      if (!rev) continue;
      const h = materializeBaseline(rev);
      handles.push(h);
      bases.push({ label, rev: resolveRev(rev), dir: h.dir });
    }
    const childOpts = { quick: opts.quick, only: opts.only, today };
    const [current, ...baseRuns] = await Promise.all([
      runChild(__dirname, childOpts), ...bases.map((b) => runChild(b.dir, childOpts)),
    ]);
    const comparisons = bases.map((b, i) => ({ label: b.label, rev: b.rev, ...diffRuns(current, baseRuns[i]) }));
    const report = { notValidation: NOT_VALIDATION, quick: opts.quick, runs: Object.keys(current).length, today, comparisons };
    process.stdout.write(opts.json ? `${JSON.stringify(report, null, 2)}\n` : `${render(report)}\n`);
    const drift = comparisons.some((c) => c.drifted > 0);
    return drift && !opts.allowDrift ? EXIT.DRIFT : EXIT.OK;
  } catch (e) {
    process.stderr.write(`error operativo: ${e.message}\n`);
    return EXIT.OPERATIONAL;
  } finally {
    handles.forEach((h) => h.cleanup());
  }
};

if (require.main === module) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; });
}

module.exports = { main, runRevision, diffRuns, summarizeResult, summarizeScenario, recipeSig, flatten, parseArgs, EXIT, NOT_VALIDATION };
