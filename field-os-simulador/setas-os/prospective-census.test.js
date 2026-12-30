'use strict';
// Conciliación al corte (PERITO-VALIDACION.md) sobre prospective-census.js.
// Lo que se fija aquí no es un número del modelo: es que el censo no pueda
// inflar la fracción evaluable. Un lote llega a E solo con pronóstico congelado,
// cierre confirmado, cronología completa y evidencia externa; si falta
// cualquiera de las cuatro cosas, cae en su categoría y se dice por qué.
const { test } = require('node:test');
const assert = require('node:assert/strict');

const census = require('./prospective-census.js');
const F = require('./eb-forecast-record.js');

const AS_OF = Date.parse('2026-12-20T00:00:00Z');
const RECIPE = [{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }];

const snapshot = (overrides = {}) => ({
  schema: F.SCHEMA,
  capturedAt: '2026-10-01T14:00:00Z',
  modelVersion: 'eb-heuristic-19',
  sKey: 'p_ostreatus_gris',
  recipe: RECIPE,
  shown: { central: 80, low: 60, high: 100 },
  confidence: { scale: 'B', level: 'low' },
  ...overrides,
});

const lot = (id, overrides = {}) => ({
  id,
  codigo: id,
  lifecycleState: 'closed',
  peseSeco: 100,
  recipeRef: { sKey: 'p_ostreatus_gris', recipe: RECIPE },
  forecastSnapshot: snapshot(),
  outcome: { status: 'completed-success', verified: true },
  forecastRecordedAt: '2026-10-01T15:00:00Z',
  firstOutcomeAt: '2026-11-05T12:00:00Z',
  outcomeAvailableAt: '2026-12-01T12:00:00Z',
  ...overrides,
});

const harvest = (loteId, kg) => ({ id: `${loteId}-h`, loteId, pesoFresco: kg, unit: 'kg' });

// Verificador externo de juguete: acredita los lotes que se le nombren. En la
// práctica lo arma el CLI a partir de --verificacion, contra una fuente distinta
// del propio documento del lote.
const attest = (...ids) => ({ asOf: AS_OF, verifyChronology: ({ loteId }) => ids.includes(loteId) });

test('un lote con las cuatro condiciones es un par prospectivo válido', () => {
  const r = census.classifyLot(lot('L1'), [harvest('L1', 72)], attest('L1'));
  assert.equal(r.category, 'E');
  assert.equal(r.actualEB, 72);
  assert.equal(r.errorSigned, 8); // 80 mostrado − 72 observado
  assert.equal(r.errorAbs, 8);
  assert.equal(r.inBand, true);
  assert.equal(r.modelVersion, 'eb-heuristic-19');
});

test('sin pronóstico congelado el lote es A, aunque el resultado sea impecable', () => {
  const r = census.classifyLot(lot('L1', { forecastSnapshot: null }), [harvest('L1', 72)], attest('L1'));
  assert.equal(r.category, 'A');
  assert.equal(r.reason, 'sin-pronostico');
  assert.equal(r.errorAbs, null);
});

test('sin evidencia externa el lote es D, no E: la fecha del propio lote no acredita nada', () => {
  const r = census.classifyLot(lot('L1'), [harvest('L1', 72)], { asOf: AS_OF });
  assert.equal(r.category, 'D');
  assert.equal(r.reason, 'unverified-chronology');
});

test('una marca de tiempo ausente deja el lote en D por cronología incompleta', () => {
  const r = census.classifyLot(lot('L1', { outcomeAvailableAt: null }), [harvest('L1', 72)], attest('L1'));
  assert.equal(r.category, 'D');
  assert.equal(r.reason, 'unknown-chronology');
});

test('resultado conocido antes del registro: D, por cronología imposible', () => {
  // firstOutcomeAt anterior a forecastRecordedAt — el pronóstico se anotó
  // después de ver el resultado.
  const r = census.classifyLot(lot('L1', { firstOutcomeAt: '2026-09-30T12:00:00Z' }), [harvest('L1', 72)], attest('L1'));
  assert.equal(r.category, 'D');
  assert.equal(r.reason, 'invalid-chronology');
});

test('un ciclo sin cerrar es B y un denominador inválido es C', () => {
  const abierto = census.classifyLot(
    lot('L1', { lifecycleState: 'fructificacion', outcome: { status: 'partial', verified: false } }),
    [harvest('L1', 20)], attest('L1'),
  );
  assert.equal(abierto.category, 'B');
  const sinPeso = census.classifyLot(lot('L2', { peseSeco: 0 }), [harvest('L2', 60)], attest('L2'));
  assert.equal(sinPeso.category, 'C');
  assert.equal(sinPeso.reason, 'invalid-dry-weight');
});

test('la EB sale de las cosechas del propio lote, no de las de todos', () => {
  const cosechas = [harvest('L1', 72), harvest('L2', 150)];
  const r = census.classifyLot(lot('L1'), cosechas, attest('L1'));
  assert.equal(r.actualEB, 72);
});

test('N cuadra con A+B+C+D+E y las dos fracciones salen de ese censo', () => {
  const lotes = [
    lot('E1'),
    lot('A1', { forecastSnapshot: null }),
    lot('B1', { lifecycleState: 'incubacion', outcome: { status: 'partial', verified: false } }),
    lot('C1', { peseSeco: 0 }),
    lot('D1', { outcomeAvailableAt: null }),
  ];
  const cosechas = lotes.map((l) => harvest(l.id, 72));
  const report = census.census(lotes, cosechas, attest('E1', 'A1', 'B1', 'C1', 'D1'));
  assert.equal(report.n, 5);
  assert.ok(report.balanced);
  assert.deepEqual(report.counts, { A: 1, B: 1, C: 1, D: 1, E: 1 });
  assert.equal(report.forecastAvailability, 4 / 5);
  assert.equal(report.evaluableFraction, 1 / 5);
  assert.deepEqual(report.unknownReasons, []);
  // El lote sin pronóstico se cuenta aparte por versión, no bajo una inventada.
  assert.equal(report.versions['(sin versión)'].A, 1);
});

test('con E vacío el resultado principal es null, no cero', () => {
  const report = census.census([lot('A1', { forecastSnapshot: null })], [harvest('A1', 72)], attest('A1'));
  const out = census.primaryOutcome(report);
  assert.equal(out.e, 0);
  assert.equal(out.meanAbsError, null);
  assert.equal(out.band, null);
});

test('el resultado principal pesa igual cada lote y reporta la banda aparte', () => {
  const lotes = [lot('E1'), lot('E2'), lot('E3')];
  const cosechas = [harvest('E1', 72), harvest('E2', 80), harvest('E3', 30)];
  const report = census.census(lotes, cosechas, attest('E1', 'E2', 'E3'));
  const out = census.primaryOutcome(report);
  assert.equal(out.e, 3);
  // Errores 8, 0 y 50 → media 19,33; mediana 8; máximo 50.
  assert.ok(Math.abs(out.meanAbsError - 58 / 3) < 1e-9);
  assert.equal(out.medianAbsError, 8);
  assert.equal(out.maxAbsError, 50);
  assert.equal(out.band.valid, 3);
  assert.equal(out.band.hits, 2); // 30 queda fuera de 60–100
  assert.equal(out.band.meanWidth, 40);
});

test('un cero confirmado se queda en E y se informa aparte', () => {
  const cero = lot('Z1', { outcome: { status: 'completed-zero-yield', verified: true } });
  const report = census.census([cero], [], attest('Z1'));
  assert.equal(report.counts.E, 1);
  assert.equal(report.zeroYieldInE, 1);
  assert.equal(report.rows[0].actualEB, 0);
});

test('todo motivo de los dos módulos canónicos tiene categoría asignada', () => {
  const calib = require('./historical-calibration.js');
  const known = Object.keys(census.REASON_CATEGORY);
  for (const reason of Object.keys(calib.EXCLUSION_LABELS)) {
    assert.ok(known.includes(reason), `motivo sin categoría: ${reason}`);
  }
  // Y uno desconocido no desaparece: cae en C y se declara.
  assert.equal(census.categoryOf('motivo-que-no-existe'), 'C');
});

test('el censo detiene la doble inscripción y las cosechas con dos dueños', () => {
  assert.throws(() => census.census([lot(1),lot('1')]), /duplicados/);
  const h = harvest('A',10);
  assert.throws(() => census.census([lot('A'),lot('B')],[h,{...h,loteId:'B'}]), /varios lotes/);
});

test('una receta distinta o versión ausente no acredita el pronóstico anterior', () => {
  for (const patch of [{recipe:[]}, {sKey:'otra'}, {modelVersion:' '}, {recipe:[{id:'otra',p:100}]}]) {
    const row = census.classifyLot(lot('L',{forecastSnapshot:snapshot(patch)}),[harvest('L',72)],attest('L'));
    assert.equal(row.category,'A');
    assert.equal(row.actualEB,null);
  }
  assert.equal(census.classifyLot(lot('L',{forecastSnapshot:snapshot({recipe:[...RECIPE].reverse()})}),
    [harvest('L',72)],attest('L')).category,'E');
});
