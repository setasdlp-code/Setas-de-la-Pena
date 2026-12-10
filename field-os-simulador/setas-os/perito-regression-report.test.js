'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const runner = require('./perito-regression-report.js');
const { parseArgs, extractLiteral, buildDelta, buildCaseCounts, main, EXIT, NO_CORPUS_MSG } = runner;

// main() escribe el reporte a stdout/stderr; en los tests solo interesa el
// código de salida, así que se silencia la salida durante la llamada.
const quietMain = (argv) => {
  const outW = process.stdout.write.bind(process.stdout);
  const errW = process.stderr.write.bind(process.stderr);
  let stderr = '';
  process.stdout.write = () => true;
  process.stderr.write = (chunk) => { stderr += chunk; return true; };
  try {
    return { code: main(argv), stderr };
  } finally {
    process.stdout.write = outW;
    process.stderr.write = errW;
  }
};

const withTempFile = (contents, fn) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'perito-regr-test-'));
  const file = path.join(dir, 'fixtures.json');
  fs.writeFileSync(file, contents);
  try { return fn(file); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
};

// ── La invariante crítica ─────────────────────────────────────────
// Un "pass" sin corpus es exactamente la falla que esta herramienta existe
// para evitar: diría "sin regresión" habiendo validado cero lotes reales.
test('sin corpus (archivo ausente) sale NO-CERO y lo dice explícitamente', () => {
  const { code, stderr } = quietMain(['--fixtures=/no/existe/ground-truth-fixtures.json', '--no-baseline']);
  assert.notEqual(code, 0);
  assert.equal(code, EXIT.NO_CORPUS);
  assert.match(stderr, new RegExp(NO_CORPUS_MSG));
});

// Contrato de códigos (Paso 1c): `1 / NO_CORPUS` es EXCLUSIVO del archivo ausente.
// Un corpus presente pero inválido o sin casos utilizables es corpus sucio (3),
// porque CI tolera el 1 y no debe tolerar un corpus defectuoso.
test('corpus vacío ([]) sale 3 (corpus sucio), NO 1 — no es un pass vacuo ni NO_CORPUS', () => {
  withTempFile('[]', (file) => {
    const { code, stderr } = quietMain([`--fixtures=${file}`, '--no-baseline']);
    assert.equal(code, EXIT.DIRTY_CORPUS);
    assert.notEqual(code, EXIT.NO_CORPUS);
    assert.doesNotMatch(stderr, new RegExp(NO_CORPUS_MSG));
    assert.match(stderr, /corpus sucio/);
  });
});

test('corpus donde TODAS las fixtures son inválidas sale 3, no "0 errores" ni NO_CORPUS', () => {
  withTempFile(JSON.stringify([{ sKey: 'x' }, { recipe: [] }]), (file) => {
    const { code, stderr } = quietMain([`--fixtures=${file}`, '--no-baseline']);
    assert.equal(code, EXIT.DIRTY_CORPUS);
    assert.doesNotMatch(stderr, new RegExp(NO_CORPUS_MSG));
    assert.match(stderr, /descartada/);
  });
});

test('corpus con JSON malformado sale 3 en vez de reventar o pasar como NO_CORPUS', () => {
  withTempFile('{ esto no es json [', (file) => {
    const { code, stderr } = quietMain([`--fixtures=${file}`, '--no-baseline']);
    assert.equal(code, EXIT.DIRTY_CORPUS);
    assert.doesNotMatch(stderr, new RegExp(NO_CORPUS_MSG));
  });
});

test('los códigos de salida son distintos entre sí y NO_CORPUS vale 1', () => {
  assert.equal(EXIT.NO_CORPUS, 1);
  assert.equal(EXIT.DIRTY_CORPUS, 3);
  assert.equal(new Set(Object.values(EXIT)).size, Object.keys(EXIT).length);
});

// ── Fixtures descartadas se reportan, no se tragan ────────────────
test('fixtures descartadas por loadFixtures fallan la compuerta por defecto', () => {
  const corpus = JSON.stringify([
    { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }], ebReal: 95, loteId: 'OK-1' },
    { sKey: 'p_ostreatus_gris', recipe: [], ebReal: 90, loteId: 'MALA-1' },
  ]);
  withTempFile(corpus, (file) => {
    const conGate = quietMain([`--fixtures=${file}`, '--no-baseline']);
    assert.equal(conGate.code, EXIT.DIRTY_CORPUS);
    const tolerado = quietMain([`--fixtures=${file}`, '--no-baseline', '--allow-skipped']);
    assert.equal(tolerado.code, EXIT.OK);
  });
});

// ── Umbrales absolutos ────────────────────────────────────────────
test('--max-mean falla cuando el error medio contra campo excede el umbral', () => {
  const corpus = JSON.stringify([
    { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }], ebReal: 95, loteId: 'OK-1' },
  ]);
  withTempFile(corpus, (file) => {
    assert.equal(quietMain([`--fixtures=${file}`, '--no-baseline', '--max-mean=100']).code, EXIT.OK);
    assert.equal(quietMain([`--fixtures=${file}`, '--no-baseline', '--max-mean=0.001']).code, EXIT.REGRESSION);
  });
});

// ── Extracción del catálogo de producción ─────────────────────────
test('loadProductionCatalog extrae SPP e INGS reales de simulador-app.js', () => {
  const { SPP, INGS } = runner.loadProductionCatalog(__dirname);
  assert.ok(Object.keys(SPP).length >= 5, 'se esperaban varias especies en SPP');
  assert.ok(INGS.length >= 20, 'se esperaban muchos ingredientes en INGS');
  assert.ok(SPP.p_ostreatus_gris && SPP.p_ostreatus_gris.cn_optimal, 'falta p_ostreatus_gris con cn_optimal');
});

test('extractLiteral falla ruidosamente si la declaración no está', () => {
  assert.throws(() => extractLiteral('const OTRA = {\n};\n', 'SPP', '{', '}'), /no se encontró la declaración/);
});

// ── delta ─────────────────────────────────────────────────────────
test('buildDelta resta actual − base y devuelve null sin base', () => {
  assert.equal(buildDelta({ meanAbsErrorEB: 5, maxAbsErrorEB: 9 }, null), null);
  const d = buildDelta({ meanAbsErrorEB: 5, maxAbsErrorEB: 9 }, { meanAbsErrorEB: 3, maxAbsErrorEB: 4 });
  assert.equal(d.meanAbsErrorEB, 2);
  assert.equal(d.maxAbsErrorEB, 5);
});

test('buildDelta deja null cuando alguna métrica no es finita', () => {
  const d = buildDelta({ meanAbsErrorEB: null, maxAbsErrorEB: 9 }, { meanAbsErrorEB: 3, maxAbsErrorEB: 4 });
  assert.equal(d.meanAbsErrorEB, null);
  assert.equal(d.maxAbsErrorEB, 5);
});

// ── args ──────────────────────────────────────────────────────────
test('parseArgs usa HEAD~1 por defecto y tolerancia 0 — cualquier empeoramiento falla', () => {
  const o = parseArgs([]);
  assert.equal(o.baseline, 'HEAD~1');
  assert.equal(o.tolerance, 0);
  assert.equal(o.allowSkipped, false);
});

test('parseArgs acepta --baseline, --no-baseline y --tolerance', () => {
  assert.equal(parseArgs(['--baseline=main']).baseline, 'main');
  assert.equal(parseArgs(['--no-baseline']).baseline, null);
  assert.equal(parseArgs(['--tolerance=1.5']).tolerance, 1.5);
});

test('parseArgs marca opciones desconocidas en vez de ignorarlas', () => {
  assert.deepEqual(parseArgs(['--typo=1']).unknown, ['--typo=1']);
});

// ── Evidencia preliminar: n de casos por especie y por tratamiento ──
// Los primeros lotes no son validación; el reporte dice cuántos casos hay por
// especie y por tratamiento para que nadie lea 2-3 lotes como evidencia sólida.
test('buildCaseCounts cuenta casos por especie y por tratamiento (receta o campo tratamiento)', () => {
  const recipeA = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }];
  const recipeAReordered = [{ id: 'salvado_trigo', p: 20 }, { id: 'paja_trigo', p: 80 }];
  const recipeB = [{ id: 'paja_trigo', p: 90 }, { id: 'salvado_trigo', p: 10 }];
  const counts = buildCaseCounts([
    { sKey: 'p_ostreatus_gris', recipe: recipeA, ebReal: 90 },
    { sKey: 'p_ostreatus_gris', recipe: recipeAReordered, ebReal: 88 },
    { sKey: 'p_ostreatus_gris', recipe: recipeB, ebReal: 70 },
    { sKey: 'shiitake', recipe: recipeA, ebReal: 50, tratamiento: 'autoclave 90 min' },
  ]);
  assert.deepEqual(counts.bySpecies, { p_ostreatus_gris: 3, shiitake: 1 });
  assert.equal(counts.byTreatment['p_ostreatus_gris · paja_trigo 80 + salvado_trigo 20'], 2);
  assert.equal(counts.byTreatment['p_ostreatus_gris · paja_trigo 90 + salvado_trigo 10'], 1);
  assert.equal(counts.byTreatment['shiitake · autoclave 90 min'], 1);
  assert.equal(counts.total, 4);
});

test('con corpus válido el reporte JSON trae los n por especie/tratamiento y la etiqueta preliminar', () => {
  const corpus = JSON.stringify([
    { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }], ebReal: 95, loteId: 'OK-1' },
  ]);
  withTempFile(corpus, (file) => {
    const outW = process.stdout.write.bind(process.stdout);
    let out = '';
    process.stdout.write = (c) => { out += c; return true; };
    let code;
    try { code = main([`--fixtures=${file}`, '--no-baseline', '--json']); } finally { process.stdout.write = outW; }
    assert.ok([EXIT.OK, EXIT.DIRTY_CORPUS].includes(code), `código inesperado ${code}`);
    const report = JSON.parse(out);
    assert.equal(report.corpus.cases.total, 1);
    assert.deepEqual(report.corpus.cases.bySpecies, { p_ostreatus_gris: 1 });
    assert.equal(report.corpus.preliminary, true);
    assert.match(report.corpus.preliminaryNote, /evidencia preliminar/);
  });
});
