#!/usr/bin/env node
'use strict';
// Informe por lote del pronóstico del Perito contra el resultado final, con el
// censo A–E de PERITO-VALIDACION.md. Solo lee; no calibra ni cambia el modelo.
// Uso: node perito-lot-report.js --bitacora=<respaldo.json> [--json]
// Salida: 0 con lotes · 1 sin lotes · 2 error de operación.
const fs = require('node:fs');
const { extractBitacora } = require('./build-ground-truth-corpus.js');
const { measurementStatus } = require('./eb-forecast-record.js');

const CATEGORIES = {
  A: 'sin pronóstico utilizable', B: 'sin cierre confirmado', C: 'cierre sin resultado válido',
  D: 'cronología sin verificar', E: 'par prospectivo válido',
};
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const summarize = (rows) => ({
  n: rows.length,
  meanAbsError: mean(rows.map((r) => Math.abs(r.signedError))),
  meanSignedError: mean(rows.map((r) => r.signedError)),
  inBand: rows.filter((r) => r.inBand).length,
});

const buildReport = ({ lotes, cosechas }, options = {}) => {
  const ids = lotes.map((l) => l?.id);
  if (ids.some((id) => !id) || new Set(ids).size !== ids.length) throw new Error('hay lotes sin identidad o duplicados; conciliar antes de medir');
  const lots = lotes.map((lote) => {
    const s = measurementStatus(lote, cosechas.filter((c) => c && c.loteId === lote.id), options);
    const f = s.evaluation.forecast;
    return {
      loteId: lote.id, codigo: lote.codigo || null, sKey: lote.recipeRef?.sKey || null, modelVersion: f?.modelVersion || null,
      category: s.category, reason: s.reason, forecast: f ? f.shown : null,
      dryKg: Number(lote.peseSeco) || null, dryProvenance: s.dryProvenance, dryAfterFirstHarvest: lote.masaSecaRegistro?.afterFirstHarvest ?? null,
      actualEB: s.evaluation.status === 'evaluado' ? s.evaluation.actualEB : null, partialEB: s.closed ? null : s.actualEB,
      signedError: s.signedError, inBand: s.evaluation.inBand ?? null,
      missing: s.steps.filter((x) => !x.done).map((x) => `${x.label}: ${x.detail}`),
    };
  });
  const census = Object.fromEntries(Object.keys(CATEGORIES).map((k) => [k, lots.filter((l) => l.category === k).length]));
  return { schema: 'setas.perito-lot-report.v1', total: lots.length, census, lots,
    prospective: summarize(lots.filter((l) => l.category === 'E')), retrospective: summarize(lots.filter((l) => l.category === 'D')) };
};

const pp = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}`;
const print = (r) => {
  const out = [`${r.total} lote(s) · ${Object.entries(r.census).map(([k, n]) => `${k} ${n}`).join(' · ')}`, ''];
  r.lots.forEach((l) => {
    out.push(`${l.codigo || l.loteId} · ${l.category} (${CATEGORIES[l.category]}${l.reason ? `: ${l.reason}` : ''})`);
    out.push(`  pronóstico: ${l.forecast ? `${l.forecast.central} % (${l.forecast.low}–${l.forecast.high})` : 'sin dato'}`);
    out.push(`  masa seca: ${l.dryKg ? `${Math.round(l.dryKg * 1000) / 1000} kg` : 'sin dato'} · procedencia: ${l.dryProvenance || 'sin declarar'}${l.dryAfterFirstHarvest ? ' · registrada después de la primera cosecha' : ''}`);
    if (l.actualEB != null) out.push(`  resultado final: ${l.actualEB.toFixed(1)} % · error (pronóstico − real): ${pp(l.signedError)} pp · ${l.inBand ? 'dentro' : 'fuera'} de la banda`);
    else if (l.partialEB != null) out.push(`  acumulado hasta ahora: ${l.partialEB.toFixed(1)} % (lote sin cerrar; no es resultado final)`);
    l.missing.forEach((m) => out.push(`  falta · ${m}`));
  });
  [['Prospectivo (E)', r.prospective], ['Retrospectivo, sin cronología verificada (D)', r.retrospective]].forEach(([label, s]) => out.push('',
    s.n ? `${label}: n = ${s.n} · error absoluto medio ${s.meanAbsError.toFixed(1)} pp · error firmado medio ${pp(s.meanSignedError)} pp · en banda ${s.inBand}/${s.n}` : `${label}: sin datos`));
  out.push('', 'Informe descriptivo. No autoriza a cambiar el modelo ni acredita su exactitud.');
  return out.join('\n');
};

const main = (argv) => {
  const file = argv.find((a) => a.startsWith('--bitacora='))?.slice(11);
  const unknown = argv.find((a) => a !== '--json' && !a.startsWith('--bitacora='));
  if (!file || unknown) { process.stderr.write('Uso: node perito-lot-report.js --bitacora=<respaldo.json> [--json]\n'); return 2; }
  try {
    const report = buildReport(extractBitacora(JSON.parse(fs.readFileSync(file, 'utf8')), file));
    process.stdout.write(`${argv.includes('--json') ? JSON.stringify(report, null, 2) : print(report)}\n`);
    return report.total ? 0 : 1;
  } catch (err) { process.stderr.write(`${err.message}\n`); return 2; }
};
if (require.main === module) process.exitCode = main(process.argv.slice(2));
module.exports = { buildReport, print, main };
