'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tool = require('./build-ground-truth-corpus.js');
const calib = require('./historical-calibration.js');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'setas-corpus-'));
const write = (dir, name, data) => {
  const file = path.join(dir, name);
  fs.writeFileSync(file, JSON.stringify(data), 'utf8');
  return file;
};

// Lote cerrado, con receta, peso seco y una cosecha válida: el caso elegible.
const closedLote = (id, overrides = {}) => ({
  id,
  codigo: id,
  lifecycleState: 'closed',
  peseSeco: 10,
  fechaInoculacion: '2026-01-10',
  recipeRef: { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }] },
  ...overrides,
});
const harvest = (id, loteId, kg) => ({ id, loteId, pesoFresco: kg, unit: 'kg' });

test('extractBitacora acepta las tres formas de export', () => {
  const payload = { lotes: [1], cosechas: [2] };
  assert.deepEqual(tool.extractBitacora(payload, 'x'), { lotes: [1], cosechas: [2] });
  assert.deepEqual(tool.extractBitacora({ bitLotes: [1], bitCosechas: [2] }, 'x'), { lotes: [1], cosechas: [2] });
  assert.deepEqual(tool.extractBitacora({ data: payload }, 'x'), { lotes: [1], cosechas: [2] });
});

test('extractBitacora nombra las claves encontradas cuando el formato no calza', () => {
  assert.throws(
    () => tool.extractBitacora({ batches: [], harvests: [] }, 'export.json'),
    /batches, harvests/,
    'el error debe decir qué claves había, no solo que el formato es inválido',
  );
});

test('un lote cerrado con cosecha válida produce una fixture con el EB derivado', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1')],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const out = path.join(dir, 'corpus.json');
  const code = tool.main([`--bitacora=${bit}`, `--out=${out}`, '--json', '--min-per-species=1']);
  assert.equal(code, tool.EXIT.OK);

  const fixtures = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(fixtures.length, 1);
  assert.equal(fixtures[0].sKey, 'p_ostreatus_gris');
  // 9.5 kg fresco / 10 kg seco = 95 % EB
  assert.equal(fixtures[0].ebReal, 95);
  assert.equal(fixtures[0].loteId, 'L1');
  assert.deepEqual(fixtures[0].recipe, [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }]);
});

test('la salida es consumible por ground-truth-regression.loadFixtures sin descartes', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1'), closedLote('L2')],
    cosechas: [harvest('H1', 'L1', 9.5), harvest('H2', 'L2', 7)],
  });
  const out = path.join(dir, 'corpus.json');
  tool.main([`--bitacora=${bit}`, `--out=${out}`, '--min-per-species=1']);

  const gt = require('./ground-truth-regression.js');
  const loaded = gt.loadFixtures(fs.readFileSync(out, 'utf8'));
  assert.equal(loaded.error, null);
  assert.equal(loaded.skipped, 0, 'ninguna fixture generada puede ser descartada por el consumidor');
  assert.equal(loaded.fixtures.length, 2);
});

test('un lote sin cerrar no entra al corpus', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1', { lifecycleState: 'incubacion' })],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const out = path.join(dir, 'corpus.json');
  const code = tool.main([`--bitacora=${bit}`, `--out=${out}`]);
  assert.equal(code, tool.EXIT.NO_ELIGIBLE);
  assert.equal(fs.existsSync(out), false, 'sin fixtures elegibles no se escribe archivo');
});

test('sin fixtures elegibles el corpus no se escribe ni se vacía uno existente', () => {
  const dir = tmp();
  const out = path.join(dir, 'corpus.json');
  fs.writeFileSync(out, JSON.stringify([{ sKey: 'shiitake', recipe: [{ id: 'x', p: 100 }], ebReal: 50 }]), 'utf8');
  const bit = write(dir, 'bit.json', { lotes: [], cosechas: [] });

  const code = tool.main([`--bitacora=${bit}`, `--out=${out}`]);
  assert.equal(code, tool.EXIT.NO_ELIGIBLE);
  const still = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(still.length, 1, 'un corpus previo no puede quedar pisado por una corrida vacía');
});

test('el mismo lote en Bitácora y como prueba guardada cuenta una sola vez', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1')],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const trials = write(dir, 'trials.json', [{
    id: 'T1',
    loteId: 'L1',
    sKey: 'p_ostreatus_gris',
    recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }],
    ebReal: 95,
    outcome: { status: 'completed-success', verified: true },
  }]);
  const out = path.join(dir, 'corpus.json');
  tool.main([`--bitacora=${bit}`, `--trials=${trials}`, `--out=${out}`, '--min-per-species=1']);

  const fixtures = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(fixtures.length, 1, 'el mismo hecho registrado dos veces no es dos evidencias');
});

test('copias contradictorias del mismo lote se excluyen en vez de elegir una', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1')],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const trials = write(dir, 'trials.json', [{
    id: 'T1',
    loteId: 'L1',
    sKey: 'p_ostreatus_gris',
    recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }],
    ebReal: 40,
    outcome: { status: 'completed-success', verified: true },
  }]);
  const out = path.join(dir, 'corpus.json');
  const code = tool.main([`--bitacora=${bit}`, `--trials=${trials}`, `--out=${out}`]);
  assert.equal(code, tool.EXIT.NO_ELIGIBLE, 'dos EB distintas para el mismo lote no tienen ganador');
});

test('el criterio de elegibilidad es el de historical-calibration, no uno propio', () => {
  // Si alguien reimplementa el filtro aquí, esta prueba lo detecta: el conjunto
  // de lotes elegibles debe coincidir exactamente con el del módulo canónico.
  const lotes = [
    closedLote('L1'),
    closedLote('L2', { lifecycleState: 'incubacion' }),
    closedLote('L3', { peseSeco: 0 }),
    closedLote('L4', { recipeRef: null }),
  ];
  const cosechas = [harvest('H1', 'L1', 9.5), harvest('H2', 'L2', 5), harvest('H3', 'L3', 5), harvest('H4', 'L4', 5)];

  const canonical = calib.assessHistory(calib.bitacoraObservations(lotes, cosechas), 'be')
    .eligibleRows.map(r => r.loteId).sort();

  const dir = tmp();
  const bit = write(dir, 'bit.json', { lotes, cosechas });
  const out = path.join(dir, 'corpus.json');
  tool.main([`--bitacora=${bit}`, `--out=${out}`, '--min-per-species=1']);
  const mine = JSON.parse(fs.readFileSync(out, 'utf8')).map(f => f.loteId).sort();

  assert.deepEqual(mine, canonical);
});

test('--dry-run reporta sin escribir', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1')],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const out = path.join(dir, 'corpus.json');
  const code = tool.main([`--bitacora=${bit}`, `--out=${out}`, '--dry-run', '--json', '--min-per-species=1']);
  assert.equal(code, tool.EXIT.OK);
  assert.equal(fs.existsSync(out), false);
});

test('una especie bajo el mínimo se reporta como delgada', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1')],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const out = path.join(dir, 'corpus.json');
  tool.main([`--bitacora=${bit}`, `--out=${out}`, '--dry-run', '--min-per-species=10']);
  // countBySpecies es la base del aviso; se verifica directo para no depender
  // de capturar stdout.
  const counts = tool.countBySpecies([{ sKey: 'p_ostreatus_gris' }]);
  assert.deepEqual(counts, { p_ostreatus_gris: 1 });
  assert.ok(tool.DEFAULT_MIN_PER_SPECIES >= 10, 'el mínimo por defecto no puede bajar sin justificación estadística');
});

test('sin fuentes el script falla en vez de escribir un corpus vacío', () => {
  assert.equal(tool.main([]), tool.EXIT.OPERATIONAL);
});

test('un argumento desconocido falla en vez de ignorarse', () => {
  assert.equal(tool.main(['--bitacoraa=x.json']), tool.EXIT.OPERATIONAL);
});

test('extractBitacora acepta el respaldo que descarga la app (setas.prototype-backup.v1)', () => {
  const backup = {
    schema: 'setas.prototype-backup.v1',
    collections: { sdp_bit_lotes: [1], sdp_bit_cosechas: [2], sdp_bit_bolsas: [3] },
  };
  assert.deepEqual(tool.extractBitacora(backup, 'x'), { lotes: [1], cosechas: [2] });
});

// ── motivo por lote, validación contra catálogo, indicador por especie ──────

const CATALOG = {
  SPP: { p_ostreatus_gris: {}, shiitake: {} },
  INGS: [{ id: 'paja_trigo' }, { id: 'salvado_trigo' }],
};
const capture = (fn) => {
  const chunks = [];
  const orig = process.stdout.write.bind(process.stdout);
  process.stdout.write = (s) => { chunks.push(String(s)); return true; };
  try { fn(); } finally { process.stdout.write = orig; }
  return chunks.join('');
};

test('evaluateLots devuelve el motivo de rechazo por lote, con etiqueta legible', () => {
  const lotes = [
    closedLote('L1'),
    closedLote('L2', { lifecycleState: 'incubacion' }),
    closedLote('L3', { peseSeco: 0 }),
  ];
  const cosechas = [harvest('H1', 'L1', 9.5), harvest('H2', 'L2', 5), harvest('H3', 'L3', 5)];
  const res = tool.evaluateLots(calib.bitacoraObservations(lotes, cosechas), { catalog: CATALOG });
  const byId = Object.fromEntries(res.lots.map(l => [l.loteId, l]));
  assert.equal(byId.L1.eligible, true);
  assert.equal(byId.L1.reason, null);
  assert.equal(byId.L2.eligible, false);
  assert.ok(byId.L2.reason, 'todo lote rechazado lleva motivo');
  assert.ok(byId.L2.reasonLabel && byId.L2.reasonLabel !== byId.L2.reason, 'el motivo tiene etiqueta en español');
  assert.equal(byId.L3.reason, 'invalid-dry-weight');
});

test('un lote elegible para calibración pero no evaluable por el arnés se rechaza con motivo propio', () => {
  const mk = (id, ref) => closedLote(id, { recipeRef: ref });
  const lotes = [
    mk('E1', { sKey: 'p_ostreatus_gris', recipe: [] }),
    mk('E2', { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 'x' }] }),
    mk('E3', { sKey: 'especie_inventada', recipe: [{ id: 'paja_trigo', p: 100 }] }),
    mk('E4', { sKey: 'p_ostreatus_gris', recipe: [{ id: 'ingrediente_inventado', p: 100 }] }),
    mk('OK', { sKey: 'p_ostreatus_gris', recipe: [{ id: 'paja_trigo', p: 100 }] }),
  ];
  const cosechas = lotes.map((l, i) => harvest(`H${i}`, l.id, 9));
  const res = tool.evaluateLots(calib.bitacoraObservations(lotes, cosechas), { catalog: CATALOG });
  const reasons = Object.fromEntries(res.lots.map(l => [l.loteId, l.reason]));
  assert.equal(reasons.E1, 'corpus-empty-recipe');
  assert.equal(reasons.E2, 'corpus-invalid-percentage');
  assert.equal(reasons.E3, 'corpus-unknown-species');
  assert.equal(reasons.E4, 'corpus-unknown-ingredient');
  assert.equal(reasons.OK, null);
  assert.equal(res.fixtures.length, 1);
});

test('las fixtures exportadas tienen exactamente sKey, recipe, ebReal y loteId', () => {
  const lotes = [closedLote('L1')];
  const res = tool.evaluateLots(calib.bitacoraObservations(lotes, [harvest('H1', 'L1', 9.5)]), { catalog: CATALOG });
  assert.deepEqual(Object.keys(res.fixtures[0]).sort(), ['ebReal', 'loteId', 'recipe', 'sKey']);
  assert.deepEqual(res.fixtures[0].recipe[0], { id: 'paja_trigo', p: 80 });
});

test('el indicador por especie separa elegibles y rechazados e incluye especies sin elegibles', () => {
  const lotes = [
    closedLote('L1'), closedLote('L2'),
    closedLote('L3', { lifecycleState: 'incubacion' }),
    closedLote('S1', { lifecycleState: 'incubacion', recipeRef: { sKey: 'shiitake', recipe: [{ id: 'paja_trigo', p: 100 }] } }),
  ];
  const cosechas = lotes.map((l, i) => harvest(`H${i}`, l.id, 9));
  const res = tool.evaluateLots(calib.bitacoraObservations(lotes, cosechas), { catalog: CATALOG, minPerSpecies: 2 });
  const sp = Object.fromEntries(res.species.map(s => [s.sKey, s]));
  assert.deepEqual([sp.p_ostreatus_gris.eligible, sp.p_ostreatus_gris.excluded, sp.p_ostreatus_gris.belowMin], [2, 1, false]);
  assert.deepEqual([sp.shiitake.eligible, sp.shiitake.excluded, sp.shiitake.belowMin], [0, 1, true]);
});

test('la salida de texto lista cada lote rechazado con su motivo; el JSON expone lots y species', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1'), closedLote('L2', { lifecycleState: 'incubacion' })],
    cosechas: [harvest('H1', 'L1', 9.5), harvest('H2', 'L2', 5)],
  });
  const text = capture(() => tool.main([`--bitacora=${bit}`, '--dry-run']));
  assert.match(text, /Lotes rechazados \(1\)/);
  assert.match(text, /L2\s+p_ostreatus_gris\s+ciclo incompleto/);
  assert.match(text, /p_ostreatus_gris\s+1 elegible/);
  const json = JSON.parse(capture(() => tool.main([`--bitacora=${bit}`, '--dry-run', '--json'])));
  assert.equal(json.lots.length, 2);
  assert.equal(json.species[0].sKey, 'p_ostreatus_gris');
});

test('el corpus escrito pasa loadFixtures sin descartes y el catálogo real lo acepta', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', { lotes: [closedLote('L1')], cosechas: [harvest('H1', 'L1', 9.5)] });
  const out = path.join(dir, 'corpus.json');
  assert.equal(tool.main([`--bitacora=${bit}`, `--out=${out}`, '--min-per-species=1']), tool.EXIT.OK);
  const loaded = require('./ground-truth-regression.js').loadFixtures(fs.readFileSync(out, 'utf8'));
  assert.equal(loaded.skipped, 0);
});

test('un lote con ingrediente fuera del catálogo real no se exporta', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', {
    lotes: [closedLote('L1', { recipeRef: { sKey: 'p_ostreatus_gris', recipe: [{ id: 'no_existe', p: 100 }] } })],
    cosechas: [harvest('H1', 'L1', 9.5)],
  });
  const out = path.join(dir, 'corpus.json');
  assert.equal(tool.main([`--bitacora=${bit}`, `--out=${out}`]), tool.EXIT.NO_ELIGIBLE);
  assert.equal(fs.existsSync(out), false);
});

// ── Conciliación al corte (PERITO-VALIDACION.md) ──────────────────
// El censo viaja con el corpus pero responde otra pregunta, y la diferencia es
// la que estas pruebas protegen: el corpus dice qué lotes puede evaluar el
// arnés, el censo cuántos sostienen una afirmación prospectiva.
const F = require('./eb-forecast-record.js');

const withForecast = (id, overrides = {}) => closedLote(id, {
  forecastSnapshot: {
    schema: F.SCHEMA,
    capturedAt: '2026-01-09T14:00:00Z',
    modelVersion: 'eb-heuristic-19',
    sKey: 'p_ostreatus_gris',
    recipe: [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }],
    shown: { central: 90, low: 70, high: 110 },
    confidence: { scale: 'B', level: 'low' },
  },
  outcome: { status: 'completed-success', verified: true },
  forecastRecordedAt: '2026-01-09T15:00:00Z',
  firstOutcomeAt: '2026-02-20T12:00:00Z',
  outcomeAvailableAt: '2026-03-01T12:00:00Z',
  ...overrides,
});

const runJson = (args) => {
  const chunks = [];
  const original = process.stdout.write;
  process.stdout.write = (c) => { chunks.push(String(c)); return true; };
  let code;
  try { code = tool.main(args); } finally { process.stdout.write = original; }
  return { code, summary: JSON.parse(chunks.join('')) };
};

test('--asof exige un instante UTC y lo refleja en el resumen', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', { lotes: [closedLote('L1')], cosechas: [harvest('H1', 'L1', 9.5)] });
  const out = path.join(dir, 'corpus.json');
  assert.equal(tool.main([`--bitacora=${bit}`, `--out=${out}`, '--asof=2026-03-05']), tool.EXIT.OPERATIONAL);
  const { summary } = runJson([`--bitacora=${bit}`, `--out=${out}`, '--json', '--min-per-species=1', '--asof=2026-03-05T00:00:00Z']);
  assert.equal(summary.asOf, '2026-03-05T00:00:00.000Z');
});

test('el censo clasifica A–E y su N cuadra con el total de lotes inscritos', () => {
  const dir = tmp();
  const lotes = [
    withForecast('E1'),
    closedLote('A1'), // cerrado y con cosecha, pero sin pronóstico congelado
    withForecast('B1', { lifecycleState: 'fructificacion' }),
    withForecast('C1', { peseSeco: 0 }),
    withForecast('D1', { outcomeAvailableAt: null }),
  ];
  const cosechas = lotes.map((l, i) => harvest(`H${i}`, l.id, 9.5));
  const bit = write(dir, 'bit.json', { lotes, cosechas });
  const ext = write(dir, 'ext.json', [{
    loteId: 'E1',
    forecastRecordedAt: '2026-01-09T15:00:00Z',
    firstOutcomeAt: '2026-02-20T12:00:00Z',
    outcomeAvailableAt: '2026-03-01T12:00:00Z',
    ebReal: 95,
    forecastSnapshot: withForecast('E1').forecastSnapshot,
    source: 'libro de cosechas',
  }]);
  const out = path.join(dir, 'corpus.json');
  const { summary } = runJson([
    `--bitacora=${bit}`, `--verificacion=${ext}`, `--out=${out}`,
    '--json', '--min-per-species=1', '--asof=2026-03-05T00:00:00Z',
  ]);
  assert.equal(summary.census.n, 5);
  assert.ok(summary.census.balanced);
  assert.deepEqual(summary.census.counts, { A: 1, B: 1, C: 1, D: 1, E: 1 });
  assert.equal(summary.census.forecastAvailability, 4 / 5);
  assert.equal(summary.census.evaluableFraction, 1 / 5);
  // El error se mide contra lo que el usuario vio: 90 mostrado − 95 observado.
  assert.equal(summary.censusOutcome.e, 1);
  assert.equal(summary.censusOutcome.meanAbsError, 5);
  assert.equal(summary.censusOutcome.meanSignedError, -5);
});

test('sin --verificacion ningún lote llega a E, y se avisa', () => {
  const dir = tmp();
  const lotes = [withForecast('E1')];
  const bit = write(dir, 'bit.json', { lotes, cosechas: [harvest('H1', 'E1', 9.5)] });
  const out = path.join(dir, 'corpus.json');
  const { summary } = runJson([`--bitacora=${bit}`, `--out=${out}`, '--json', '--min-per-species=1', '--asof=2026-03-05T00:00:00Z']);
  assert.equal(summary.census.counts.E, 0);
  assert.equal(summary.census.counts.D, 1);
  // Y el lote sí entra al corpus: para detectar derivas de software sirve.
  assert.equal(summary.eligible, 1);
});

test('un registro externo sin fuente, duplicado o sin lote es un error de operación', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', { lotes: [withForecast('E1')], cosechas: [harvest('H1', 'E1', 9.5)] });
  const out = path.join(dir, 'corpus.json');
  const run = (rows) => tool.main([`--bitacora=${bit}`, `--verificacion=${write(dir, `ext${Math.random()}.json`, rows)}`, `--out=${out}`, '--min-per-species=1']);
  assert.equal(run([{ loteId: 'E1' }]), tool.EXIT.OPERATIONAL);
  assert.equal(run([{ source: 'x' }]), tool.EXIT.OPERATIONAL);
  assert.equal(run([{ loteId: 'E1', source: 'x' }, { loteId: 'E1', source: 'y' }]), tool.EXIT.OPERATIONAL);
});

test('un registro externo que no coincide con las marcas del lote no acredita nada', () => {
  const dir = tmp();
  const bit = write(dir, 'bit.json', { lotes: [withForecast('E1')], cosechas: [harvest('H1', 'E1', 9.5)] });
  const out = path.join(dir, 'corpus.json');
  const ext = write(dir, 'ext.json', [{
    loteId: 'E1',
    forecastRecordedAt: '2026-01-09T15:00:00Z',
    firstOutcomeAt: '2026-02-20T12:00:00Z',
    outcomeAvailableAt: '2026-03-01T12:00:00Z',
    forecastSnapshot: withForecast('E1').forecastSnapshot,
    ebReal: 70, // el lote da 95: los registros no hablan del mismo hecho
    source: 'libro de cosechas',
  }]);
  const { summary } = runJson([`--bitacora=${bit}`, `--verificacion=${ext}`, `--out=${out}`, '--json', '--min-per-species=1', '--asof=2026-03-05T00:00:00Z']);
  assert.equal(summary.census.counts.E, 0);
  assert.equal(summary.census.counts.D, 1);
});

test('la verificación vincula pronóstico completo y cero explícito, sin imputar ausencias', () => {
  const lot = withForecast('Z');
  const { forecastRecordedAt, firstOutcomeAt, outcomeAvailableAt, forecastSnapshot } = lot;
  const row = { loteId:'Z', forecastRecordedAt, firstOutcomeAt, outcomeAvailableAt, forecastSnapshot,
    source:'registro independiente sintético', ebReal:0 };
  const verify = patch => tool.buildChronologyVerifier([{ ...row, ...patch }], 'test').verify({
    ...row, actualEB:0, forecast:forecastSnapshot });
  assert.equal(verify({}), true);
  for (const ebReal of [null, '', undefined, false, ' ', 0.01, 'abc']) assert.equal(verify({ ebReal }), false);
  assert.equal(verify({ forecastSnapshot:undefined }), false);
  assert.equal(verify({ forecastSnapshot:{...forecastSnapshot, modelVersion:'otra'} }), false);
});

test('el corte del informe filtra también las fixtures y las pruebas importadas', () => {
  const asOf = Date.parse('2026-03-05T00:00:00Z');
  const rows = tool.trialObservations(['2026-03-04T00:00:00Z', '2026-03-06T00:00:00Z', null,
    '2026-03-05T00:00:00Z'].map((outcomeAvailableAt, id) => ({
    id:String(id+1), outcomeAvailableAt, sKey:'shiitake', recipe:[{id:'a',p:100}],
    ebReal:70, outcome:{verified:true,status:'completed-success'}
  })), 'test');
  const result = tool.evaluateLots(rows, {asOf});
  assert.equal(result.fixtures.length, 1);
  assert.deepEqual(result, tool.evaluateLots(rows, {asOf}));
});
