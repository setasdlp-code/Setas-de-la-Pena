'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calcLoteStats, calcLoteScore, isFechaColValida } = require('./bitacora-model.js');

// ── Fixtures compartidas ──────────────────────────────────────────
const baseLote = (overrides = {}) => ({
  id: 'BIT_1', codigo: 'SDP-260101-OST-R01', peseSeco: 1.0, costoIngKg: 1500,
  fechaInoculacion: '2026-01-01', ...overrides,
});

const bolsa = (overrides = {}) => ({
  id: 'BOLSA_1', loteId: 'BIT_1', estado: 'sana', col25: null, col50: null, col100: null,
  ...overrides,
});

const cosecha = (overrides = {}) => ({ id: 'COS_1', loteId: 'BIT_1', pesoFresco: '100', ...overrides });

test('calcLoteStats devuelve null sin lote o sin bolsas', () => {
  assert.equal(calcLoteStats(null, [bolsa()], []), null);
  assert.equal(calcLoteStats(baseLote(), [], []), null);
});

test('calcLoteStats: sin cosechas registradas, be es 0% (con peseSeco conocido) o null (sin peseSeco)', () => {
  const conPeseSeco = calcLoteStats(baseLote(), [bolsa()], []);
  assert.equal(conPeseSeco.totalFresco, 0);
  assert.equal(conPeseSeco.be, 0);

  const sinPeseSeco = calcLoteStats(baseLote({ peseSeco: 0 }), [bolsa()], []);
  assert.equal(sinPeseSeco.be, null);
});

test('calcLoteStats: contPct con 0, 1 y 3 de 3 bolsas contaminadas', () => {
  const sanas = [bolsa({ id: 'b1' }), bolsa({ id: 'b2' }), bolsa({ id: 'b3' })];
  assert.equal(calcLoteStats(baseLote(), sanas, []).contPct, 0);

  const unaContaminada = [bolsa({ id: 'b1', estado: 'contaminada' }), bolsa({ id: 'b2' }), bolsa({ id: 'b3' })];
  assert.equal(calcLoteStats(baseLote(), unaContaminada, []).contPct, (1 / 3) * 100);

  const todasContaminadas = [bolsa({ id: 'b1', estado: 'contaminada' }), bolsa({ id: 'b2', estado: 'contaminada' }), bolsa({ id: 'b3', estado: 'contaminada' })];
  assert.equal(calcLoteStats(baseLote(), todasContaminadas, []).contPct, 100);
});

test('calcLoteStats: fechas col100 anteriores a fechaInoculacion se descartan del promedio de días de colonización', () => {
  const lote = baseLote({ fechaInoculacion: '2026-01-10' });
  const bolsas = [
    bolsa({ id: 'b1', col100: '2026-01-25' }), // válida: 15 días
    bolsa({ id: 'b2', col100: '2026-01-01' }), // inválida: anterior a inoculación — se descarta
    bolsa({ id: 'b3', col100: 'no-es-una-fecha' }), // inválida: no parseable — se descarta
  ];
  const stats = calcLoteStats(lote, bolsas, []);
  assert.equal(stats.diasCol, 15);
});

test('calcLoteStats: diasCol es null si ninguna bolsa tiene col100 válido', () => {
  const stats = calcLoteStats(baseLote(), [bolsa()], []);
  assert.equal(stats.diasCol, null);
});

test('calcLoteStats: costoKg es null cuando no hay cosecha o no hay costo de referencia', () => {
  assert.equal(calcLoteStats(baseLote(), [bolsa()], []).costoKg, null); // sin cosecha
  assert.equal(calcLoteStats(baseLote({ costoIngKg: 0 }), [bolsa()], [cosecha()]).costoKg, null); // sin costo
});

test('calcLoteStats: costoKg se calcula cuando hay cosecha y peseSeco > 0', () => {
  const stats = calcLoteStats(baseLote({ peseSeco: 1, costoIngKg: 1000 }), [bolsa()], [cosecha({ pesoFresco: '500' })]);
  assert.equal(stats.totalFresco, 0.5);
  assert.equal(stats.costoKg, (1000 * 1) / 0.5);
});

test('calcLoteStats calcula cierre financiero, margenes reales y varianzas', () => {
  const lote = baseLote({
    peseSeco: 2.0,
    costoIngKg: 1500, // sustrato = 3000 COP
    spawnKg: 0.32,
    spawnCostKg: 12000, // spawn = 3840 COP
    energyCopKg: 400, // energia = 800 COP
    bagConsumableCostUnit: 300, // 2 bolsas = 600 COP
    precioVentaKg: 20000,
    ebEstimada: 80
  });
  const bolsas = [bolsa({ id: 'b1' }), bolsa({ id: 'b2' })];
  const cosechas = [
    cosecha({ id: 'c1', flush: 1, pesoFresco: '1200' }), // 1.2 kg
    cosecha({ id: 'c2', flush: 2, pesoFresco: '600' })   // 0.6 kg
  ];

  const stats = calcLoteStats(lote, bolsas, cosechas);
  assert.equal(stats.totalFresco, 1.8);
  assert.equal(stats.be, (1.8 / 2.0) * 100); // 90%
  assert.equal(stats.ebEstimada, 80);
  assert.equal(stats.varianzaEB, 10); // +10%

  // Inversión incurrida: 3000 + 3840 + 800 + 600 = 8240 COP
  assert.equal(stats.costoIncurridoTotal, 8240);
  assert.equal(stats.costoIncurridoPorBolsa, 4120);

  // Ingreso real: 1.8 kg * 20000 = 36000 COP
  assert.equal(stats.ingresoRealTotal, 36000);
  // Margen bruto real: 36000 - 8240 = 27760 COP
  assert.equal(stats.margenRealTotal, 27760);
  assert.equal(Math.round(stats.margenRealPct * 10) / 10, 77.1);

  // Desglose por oleadas (flushes)
  assert.equal(stats.flushes.length, 2);
  assert.equal(stats.flushes[0].flush, 1);
  assert.equal(stats.flushes[0].kg, 1.2);
  assert.equal(stats.flushes[0].ingreso, 24000);
  assert.equal(stats.flushes[1].flush, 2);
  assert.equal(stats.flushes[1].kg, 0.6);
  assert.equal(stats.flushes[1].ingreso, 12000);
});

test('calcLoteScore devuelve null sin stats o sin cosecha (totalFresco 0)', () => {
  assert.equal(calcLoteScore(null), null);
  assert.equal(calcLoteScore({ totalFresco: 0 }), null);
});

test('calcLoteScore nunca supera 100 ni baja de 0', () => {
  const optimo = calcLoteScore({ totalFresco: 1, be: 500, contPct: 0, diasCol: 1, costoKg: 100 });
  assert.ok(optimo <= 100);
  const pesimo = calcLoteScore({ totalFresco: 1, be: 0, contPct: 100, diasCol: 40, costoKg: 10000 });
  assert.ok(pesimo >= 0);
});

test('isFechaColValida acepta vacío, rechaza anteriores a inoculación y fechas no parseables', () => {
  assert.equal(isFechaColValida('', '2026-01-10'), true);
  assert.equal(isFechaColValida(null, '2026-01-10'), true);
  assert.equal(isFechaColValida('2026-01-15', '2026-01-10'), true);
  assert.equal(isFechaColValida('2026-01-10', '2026-01-10'), true);
  assert.equal(isFechaColValida('2026-01-05', '2026-01-10'), false);
  assert.equal(isFechaColValida('no-es-una-fecha', '2026-01-10'), false);
});

test('appendSurfaceReading agrega lecturas de superficie sin reemplazar el historial', () => {
  const { appendSurfaceReading } = require('./bitacora-model.js');
  const first = appendSurfaceReading({ id: 'b1' }, { tempC: '23.4', airC: '22', at: '2026-11-12T15:00:00Z', operador: 'ana' });
  assert.equal(first.ok, true);
  assert.deepEqual(first.reading, { tempC: 23.4, airC: 22, deltaC: 1.4, at: '2026-11-12T15:00:00.000Z', operador: 'ana', metodo: 'infrarrojo_superficie' });
  const second = appendSurfaceReading({ id: 'b1', lecturasSuperficie: first.lecturasSuperficie }, { tempC: 24, at: '2026-11-13T15:00:00Z' });
  assert.equal(second.lecturasSuperficie.length, 2);
  assert.equal(second.reading.airC, null);
  assert.equal(second.reading.deltaC, null, 'sin aire no se inventa una diferencia');
  assert.equal(second.reading.operador, 'operario_local');
});

test('appendSurfaceReading rechaza valores vacíos, no numéricos o fuera de rango', () => {
  const { appendSurfaceReading } = require('./bitacora-model.js');
  for (const tempC of ['', 'abc', null, 120, -40]) assert.equal(appendSurfaceReading({}, { tempC }).ok, false);
  assert.equal(appendSurfaceReading({}, { tempC: 22, airC: 'x' }).ok, false);
  assert.equal(appendSurfaceReading({}, { tempC: 22, at: 'no-fecha' }).ok, false);
});

test('harvestQualityError bloquea pesos por grado negativos o con decimales y firmeza inválida', () => {
  const { harvestQualityError } = require('./bitacora-model.js');
  assert.equal(harvestQualityError({ pesoPrimera: '', pesoSegunda: '', pesoDescarte: '', firmeza: '' }), '');
  assert.equal(harvestQualityError({ pesoPrimera: '100', pesoSegunda: '0', pesoDescarte: '', firmeza: 3 }), '');
  assert.match(harvestQualityError({ pesoPrimera: '-50' }), /Primera/);
  assert.match(harvestQualityError({ pesoSegunda: '10.5' }), /Segunda/);
  assert.match(harvestQualityError({ pesoDescarte: 'abc' }), /Descarte/);
  assert.match(harvestQualityError({ firmeza: 7 }), /irmeza/);
  assert.match(harvestQualityError({ firmeza: 2.5 }), /irmeza/);
});

test('calcLoteStats: un lote creado desde el Formulador usa el precio y la EB de su receta', () => {
  const { buildLaunchPlan, buildLoteRecords } = require('./launch-plan.js');
  const recipe = [{ id: 'a', p: 100 }];
  const plan = buildLaunchPlan({ recipe, bags: 6, kgPerBag: 1.5, moistureTarget: 60, ingredients: [{ id: 'a', name: 'A', moisture: 10, cost: 1000 }] });
  const { lote, bolsas } = buildLoteRecords({ form: { codigo: 'X', especie: 'Shiitake', numBolsas: 6, pesoHumedo: 1.5, humedad: 60 }, plan, analysis: { cost: 1000, cn: 40, eb: 75 }, recipe, sKey: 'shiitake', now: 1 });
  const { calcLoteStats } = require('./bitacora-model.js');
  const antes = calcLoteStats(lote, bolsas, []);
  assert.equal(antes.precioVentaKg, 38000);
  assert.equal(antes.varianzaEB, null, 'sin cosecha no hay diferencia que mostrar');
  const despues = calcLoteStats(lote, bolsas, [{ pesoFresco: 2700 }]);
  assert.equal(despues.ebEstimada, 75);
  assert.equal(Math.round(despues.varianzaEB), 0);
  // El rendimiento bajo solo es anomalía con el ciclo cerrado.
  const { buildBatchSheet } = require('./batch-sheet.js');
  const anomalias = estado => buildBatchSheet({ lote: { ...lote, lifecycleState: estado }, bolsas, cosechas: [{ loteId: lote.id, bolsaId: bolsas[0].id, pesoFresco: 500 }], nowMs: Date.parse('2027-03-01T12:00:00Z') }).anomalies.filter(a => a.kind === 'yield').length;
  assert.equal(anomalias('fruiting'), 0);
  assert.equal(anomalias('closed'), 1);
});

test('bogotaMoment muestra los instantes en hora de Tenjo y deja igual las fechas', () => {
  const { bogotaMoment } = require('./bitacora-model.js');
  assert.equal(bogotaMoment('2026-12-31T01:30:00.000Z'), '2026-12-30 20:30');
  assert.equal(bogotaMoment(Date.parse('2026-12-31T05:00:00Z')), '2026-12-31 00:00');
  assert.equal(bogotaMoment('2026-12-30'), '2026-12-30');
  assert.deepEqual([bogotaMoment(null), bogotaMoment(''), bogotaMoment('sin fecha')], ['', '', 'sin fecha']);
});

test('avance de colonización: excluye bolsas contaminadas y conserva fechas ya registradas', () => {
  const m = require('./bitacora-model.js');
  const bolsas = [{ colonizationPct: 50, estado: 'sana' }, { col100: '2026-12-01', estado: null }, { estado: 'contaminada' }, { estado: 'descartada', col100: '2026-12-01' }];
  assert.equal(m.avanceColonizacion(bolsas), 80);
  assert.equal(m.avanceColonizacion([{ estado: 'sana' }]), 0);
  assert.equal(m.avanceColonizacion([]), 0);
  assert.deepEqual(m.camposColonizacion({ col25: '2026-12-01' }, 50, '2026-12-10'), { colonizationPct: 50, col50: '2026-12-10' });
  assert.deepEqual(m.camposColonizacion({ col25: '2026-12-01', col50: '2026-12-05', col100: '2026-12-10' }, 60, '2026-12-11'), { colonizationPct: 60, col100: null });
});
test('oleadaPropuesta: días seguidos son la misma oleada; un descanso posterior abre la siguiente', () => {
  const { oleadaPropuesta } = require('./bitacora-model.js');
  const cosechas = [{ bolsaId: 'b', flush: 1, fecha: '2026-12-10' }, { bolsaId: 'b', flush: '1', fecha: '2026-12-11' }, { bolsaId: 'otra', flush: 3, fecha: '2026-12-12' }];
  const descanso = at => ({ lifecycleEvents: [{ type: 'batch_state_transition', payload: { from: 'fruiting', to: 'resting' }, at }] });
  assert.deepEqual(oleadaPropuesta({ lote: {}, cosechas, bolsaId: 'b' }), { flush: 1, previa: { flush: 1, fecha: '2026-12-11' } });
  assert.equal(oleadaPropuesta({ lote: descanso('2026-12-12T15:00:00Z'), cosechas, bolsaId: 'b' }).flush, 2);
  // 02:00 UTC del 11 todavía es el 10 en Tenjo: descanso anterior a la última cosecha.
  assert.equal(oleadaPropuesta({ lote: descanso('2026-12-11T02:00:00Z'), cosechas, bolsaId: 'b' }).flush, 1);
  assert.deepEqual(oleadaPropuesta({ lote: descanso('2026-12-12T15:00:00Z'), cosechas, bolsaId: 'nueva' }), { flush: 1, previa: null });
});

test('corregirCosecha conserva el id y los valores anteriores; sin cambios devuelve null', () => {
  const { corregirCosecha, normalizeHarvestCapture } = require('./bitacora-model.js');
  const at = '2026-12-30T12:00:00.000Z';
  const original = { ...normalizeHarvestCapture({ loteId: 'L', bolsaId: 'B1', codigo: 'B1', flush: 2, fecha: '2026-12-20', pesoFresco: 200 }), id: 'c1' };
  assert.equal(corregirCosecha(original, { ...original, flush: '2' }, at), null);
  const una = corregirCosecha(original, { ...original, flush: '1', pesoFresco: '250' }, at);
  assert.equal(una.id, 'c1');
  assert.equal(una.flush, 1);
  assert.equal(una.pesoFrescoGramos, 250);
  assert.deepEqual(una.correcciones, [{ at, antes: { pesoFresco: 200, pesoFrescoGramos: 200, flush: 2 } }]);
  const dos = corregirCosecha(una, { ...una, bolsaId: 'B2', codigo: 'B2' }, at);
  assert.equal(dos.bagId, 'B2');
  assert.equal(dos.correcciones.length, 2);
  // Registro antiguo, sin los campos que hoy añade la captura.
  const viejo = { id: 'v', loteId: 'L', bolsaId: 'B1', flush: 1, fecha: '2026-12-01', pesoFresco: 90 };
  assert.deepEqual(corregirCosecha(viejo, { ...viejo, fecha: '2026-12-02' }, at).correcciones[0].antes, { fecha: '2026-12-01' });
  // Pesada en canastilla: el neto corregido a mano reemplaza a bruto − tara.
  const canastilla = { ...normalizeHarvestCapture({ loteId: 'L', crateId: 'K', pesoBrutoGramos: 1200, taraGramos: 200, flush: 1, fecha: '2026-12-20' }), id: 'k' };
  assert.equal(corregirCosecha({ ...original, createdAt: at }, { ...original, flush: 3 }, at).createdAt, at);
  const k = corregirCosecha(canastilla, { ...canastilla, pesoFresco: '900' }, at);
  assert.equal(k.pesoFresco, 900);
  assert.equal(k.pesoBrutoGramos, null);
  assert.equal(k.correcciones[0].antes.pesoBrutoGramos, 1200);
});

test('errorFechaCosecha rechaza fechas futuras o anteriores a la inoculación', () => {
  const { errorFechaCosecha } = require('./bitacora-model.js');
  const base = { fechaInoculacion: '2026-12-02', hoy: '2026-12-30' };
  assert.equal(errorFechaCosecha({ ...base, fecha: '2026-12-30' }), '');
  assert.equal(errorFechaCosecha({ ...base, fecha: '2026-12-02' }), '');
  assert.match(errorFechaCosecha({ ...base, fecha: '2026-12-31' }), /posterior a hoy/);
  assert.match(errorFechaCosecha({ ...base, fecha: '2026-12-01' }), /2026-12-02/);
  assert.equal(errorFechaCosecha({ fecha: '2026-12-01', hoy: '2026-12-30' }), '');
  assert.match(errorFechaCosecha({ ...base, fecha: '' }), /obligatorio/);
});

test('agregarObservacion conserva lo escrito y totalBolsas usa las bolsas registradas', () => {
  const { agregarObservacion, totalBolsas } = require('./bitacora-model.js');
  assert.equal(agregarObservacion({ observaciones: 'Condensación' }, 'Mancha '), 'Condensación · Mancha');
  assert.equal(agregarObservacion({}, 'Mancha'), 'Mancha');
  assert.equal(totalBolsas({ id: 'L', numBolsas: 3 }, [1, 2, 3, 4].map(n => ({ id: n, loteId: 'L' }))), 4);
  assert.equal(totalBolsas({ id: 'L', numBolsas: 3 }, []), 3);
});

test('bolsasSinCosechar y bolsaParaCosechar miran las cosechas, no solo el estado', () => {
  const { bolsasSinCosechar, bolsaParaCosechar } = require('./bitacora-model.js');
  const bolsas = [
    { id: 'b1', num: 1, estado: 'sana' }, { id: 'b2', num: 2, estado: null },
    { id: 'b3', num: 3, estado: 'contaminada' }, { id: 'b4', num: 4, estado: 'dudosa' },
  ];
  assert.deepEqual(bolsasSinCosechar(bolsas, [{ bolsaId: 'b1' }]).map(b => b.id), ['b2', 'b4']);
  assert.equal(bolsaParaCosechar(bolsas, []).id, 'b1');
  assert.equal(bolsaParaCosechar(bolsas, [{ bolsaId: 'b1' }]).id, 'b2');
  assert.equal(bolsaParaCosechar(bolsas, ['b1', 'b2', 'b4'].map(bolsaId => ({ bolsaId }))).id, 'b1');
  assert.equal(bolsaParaCosechar([bolsas[2]], []), undefined);
});

test('oleadaPropuesta por lote: la canastilla sigue la oleada del lote', () => {
  const { oleadaPropuesta } = require('./bitacora-model.js');
  const lote = { id: 'L1', lifecycleEvents: [] };
  const cosechas = [{ loteId: 'L1', flush: 2, fecha: '2026-12-01' }, { loteId: 'L2', flush: 5, fecha: '2026-12-01' }];
  assert.equal(oleadaPropuesta({ lote, cosechas: [], porLote: true }).flush, 1);
  assert.equal(oleadaPropuesta({ lote, cosechas, porLote: true }).flush, 2);
  const descanso = { ...lote, lifecycleEvents: [{ at: '2026-12-05T15:00:00Z', payload: { to: 'resting' } }] };
  assert.equal(oleadaPropuesta({ lote: descanso, cosechas, porLote: true }).flush, 3);
  assert.equal(oleadaPropuesta({ lote, cosechas }).flush, 1);
});
