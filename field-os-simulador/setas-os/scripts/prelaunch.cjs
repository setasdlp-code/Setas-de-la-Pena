'use strict';
// Ensayo técnico local. Ningún resultado autoriza un lanzamiento físico.
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const units = (...names) => ['--test', ...names.map(n => n + '.test.js')];
const groups = [
  ['Catálogo', units('catalog-quality','ingredient-catalog-integrity','ingredient-provenance','ingredient-market-costs')],
  ['Recomendaciones', units('formulador-best','formulador-best-search','perito-scenarios','perito-fifo-costing')],
  ['Expediente', units('prospective-census','build-ground-truth-corpus','recetario-model-bridge','eb-forecast-record','launch-lote-records','perito-lot-report')],
  ['Inventario y preparación', units('inventory-ledger','launch-plan','production-readiness')],
  ['Recuperación y sincronización', units('prototype-readiness','sync-queue-no-loss','device-sync','sync-merge')],
  ['Deriva de referencia', ['perito-drift-report.js']],
  ...['formulador-mejor-bodega','lot-eb-forecast','lot-measurement','field-qr-capture',
      'multi-device-sync','lot-lifecycle'].map(name => [name, ['e2e/'+name+'.browser.cjs']]),
  ['Validación de campo', ['perito-regression-report.js']],
];

function run(execute) {
  const checks = groups.map(([name,args]) => {
    const result = execute(args);
    const log = [result.error?.message,result.stderr,result.stdout].filter(Boolean).join('\n');
    const missing = args[0] === 'perito-regression-report.js' && result.status === 1 &&
      log.includes('NO_CORPUS (exit 1)');
    const status = missing ? 'sin_corpus' : result.status === 0 && !result.error ? 'ok' : 'fallo';
    return { name, status, ...(status === 'fallo' ? {
      command:'node '+args.join(' '), detail:log.slice(-1200) || result.signal || 'Sin salida',
    } : {}) };
  });
  const exitCode = checks.some(c=>c.status==='fallo') ? 1 : checks.some(c=>c.status==='sin_corpus') ? 2 : 0;
  return { exitCode, checks };
}

if (require.main === module) {
  const report = run(args => {
    process.stderr.write('Comprobando '+args.join(' ')+'\n');
    return spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
  });
  console.log(JSON.stringify(report,null,2));
  process.exitCode = report.exitCode;
}
module.exports = { run };
