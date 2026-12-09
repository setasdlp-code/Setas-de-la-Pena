'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const hc = require('./harvest-calendar.js');
const engine = require('./flush-forecast-engine.js');

const P = engine.SPECIES_FLUSH_PROFILES.shiitake;
const lot = (o = {}) => ({ id: 'L1', codigo: 'SHI-1', especie: 'Shiitake', fechaInoculacion: '2026-12-01', numBolsas: 30, sala: 'incubacion_01', ...o });
const TODAY = '2026-12-07';
const addDays = (d, n) => hc.addDaysToDateStr(d, n);

test('Calendario de producción por lote (shiitake)', async (t) => {
  await t.test('fechas de etapas y cosechas salen del perfil del motor', () => {
    const c = hc.buildProductionCalendar(lot(), { today: TODAY });
    assert.equal(c.ok, true);
    const by = Object.fromEntries(c.stages.map((s) => [s.id, s]));
    assert.equal(by.incubacion.start, '2026-12-01');
    assert.equal(by.incubacion.end, addDays('2026-12-01', P.nominalIncubationDays - 1));
    assert.equal(by.maduracion.start, addDays('2026-12-01', P.nominalIncubationDays));
    assert.ok(by.maduracion.nominalDays >= 21 && by.maduracion.nominalDays <= 40, 'maduración dentro de 21–40 d');
    assert.deepEqual(by.maduracion.bandDays, [21, 40]);
    assert.equal(by.maduracion.provenance, 'heuristic');
    // la inducción termina antes de abrirse la ventana de la 1ª oleada
    assert.ok(by.induccion.end < by.oleada_1.start);
    P.flushes.forEach((f) => assert.equal(by[`oleada_${f.flush}`].peakDate, addDays('2026-12-01', f.daysAfterInoc)));
    const reposo = by.reposo_1;
    assert.equal(reposo.nominalDays, P.restDaysBetweenFlushes);
    assert.ok(reposo.start > by.oleada_1.end && reposo.end < by.oleada_2.start);
    assert.equal(c.currentStage, 'incubacion');
    assert.equal(c.daysSinceInoculation, 6);
  });

  await t.test('banda de incertidumbre de la 1ª cosecha y procedencia', () => {
    const c = hc.buildProductionCalendar(lot(), { today: TODAY });
    assert.equal(c.firstHarvest.expectedDate, addDays('2026-12-01', 92));
    assert.deepEqual(c.firstHarvest.bandDays, [70, 150]);
    assert.equal(c.firstHarvest.earliest, addDays('2026-12-01', 70));
    assert.equal(c.firstHarvest.latest, addDays('2026-12-01', 150));
    assert.equal(c.provenance.validatedOnFarm, false);
    assert.match(c.provenance.label, /sin validar en finca/i);
    assert.equal(c.provenance.confidence, 'low');
  });

  await t.test('tareas: mover a fructificación, cosecha, reposo; inmersión solo desde la 2ª oleada', () => {
    const c = hc.buildProductionCalendar(lot(), { today: TODAY });
    const types = c.tasks.map((x) => x.type);
    assert.ok(types.includes('mover_fructificacion'));
    assert.equal(c.tasks.filter((x) => x.type === 'cosecha').length, 3);
    const imm = c.tasks.filter((x) => x.type === 'inmersion');
    assert.deepEqual(imm.map((x) => x.flush), [2, 3], 'sin inmersión en la 1ª oleada');
    imm.forEach((x) => {
      assert.deepEqual(x.hours, [2, 24]);
      assert.deepEqual(x.waterTempC, [7, 15]);
      assert.equal(x.weighBagBeforeAfter, true);
      assert.match(x.label, /pesar la bolsa antes y después/);
    });
    const harvest2 = c.tasks.find((x) => x.id === 'cosecha_2');
    assert.ok(imm[0].date < harvest2.date, 'la inmersión precede a la cosecha de su oleada');
    const sorted = [...c.tasks].sort((a, b) => a.date.localeCompare(b.date));
    assert.deepEqual(c.tasks.map((x) => x.id), sorted.map((x) => x.id), 'tareas ordenadas por fecha');
  });

  await t.test('today inyectable: próximas tareas y etapas pasadas/en curso', () => {
    const c = hc.buildProductionCalendar(lot(), { today: '2027-03-19' });
    assert.equal(c.currentStage, 'oleada_2');
    assert.ok(c.nextTasks.every((x) => (x.endDate || x.windowEnd || x.date) >= '2027-03-19'));
    assert.equal(c.stages.find((s) => s.id === 'incubacion').status, 'pasada');
    assert.ok(!c.nextTasks.some((x) => x.id === 'cosecha_1'));
  });

  await t.test('lote sin fecha de inoculación: sin fechas inventadas', () => {
    const c = hc.buildProductionCalendar(lot({ fechaInoculacion: '' }), { today: TODAY });
    assert.equal(c.ok, false);
    assert.equal(c.supported, true);
    assert.equal(c.reason, 'sin_fecha_inoculacion');
    assert.deepEqual(c.stages, []);
    assert.deepEqual(c.tasks, []);
    assert.equal(c.firstHarvest, null);
  });

  await t.test('especie sin perfil de calendario no cae a Orellana Gris', () => {
    for (const especie of ['Orellana Gris', 'Especie rara', '']) {
      const c = hc.buildProductionCalendar(lot({ especie }), { today: TODAY });
      assert.equal(c.supported, false);
      assert.equal(c.reason, 'especie_sin_perfil');
    }
    assert.equal(hc.buildProductionCalendar(lot({ especie: 'Lentinula edodes' }), { today: TODAY }).ok, true);
  });
});

test('Solape de salas entre lotes de shiitake', async (t) => {
  await t.test('misma sala y misma etapa: reporta rango de días', () => {
    const r = hc.detectRoomOverlaps([lot({ id: 'A' }), lot({ id: 'B', fechaInoculacion: '2026-12-11' })], { today: TODAY });
    const sala = r.conflicts.filter((c) => c.tipo === 'sala');
    assert.ok(sala.length >= 1);
    const first = sala[0];
    assert.equal(first.sala, 'incubacion_01');
    assert.deepEqual(first.lotIds, ['A', 'B']);
    assert.equal(first.from, '2026-12-11');
    assert.equal(first.capacidadBolsas, null, 'sin capacidad documentada se declara null');
    assert.equal(r.capacityKnown, false);
  });

  await t.test('capacidad documentada: excedida solo si la suma de bolsas supera', () => {
    const lots = [lot({ id: 'A' }), lot({ id: 'B', numBolsas: 25 })];
    const over = hc.detectRoomOverlaps(lots, { today: TODAY, roomCapacityBags: { incubacion_01: 50 } });
    assert.ok(over.conflicts.some((c) => c.tipo === 'capacidad' && c.bolsas === 55 && c.capacidadBolsas === 50));
    const ok = hc.detectRoomOverlaps(lots, { today: TODAY, roomCapacityBags: { incubacion_01: 60 } });
    assert.ok(!ok.conflicts.some((c) => c.tipo === 'capacidad'));
  });

  await t.test('competencia por fructificación: sala igual o sin asignar; salas distintas no compiten', () => {
    const a = lot({ id: 'A', sala: 'martha_01' });
    const bSame = lot({ id: 'B', sala: 'martha_01', fechaInoculacion: '2026-12-20' });
    const bOther = lot({ id: 'B', sala: 'cloudlab_844', fechaInoculacion: '2026-12-20' });
    const bNone = lot({ id: 'B', sala: '', fechaInoculacion: '2026-12-20' });
    const fr = (b) => hc.detectRoomOverlaps([a, b], { today: TODAY }).conflicts.filter((c) => c.tipo === 'fructificacion');
    assert.ok(fr(bSame).length >= 1);
    assert.equal(fr(bSame)[0].sala, 'martha_01');
    assert.equal(fr(bOther).length, 0);
    assert.equal(fr(bNone)[0].salaNoAsignada, true);
  });

  await t.test('lotes lejanos no solapan; lotes sin calendario se omiten y se reportan', () => {
    const far = hc.detectRoomOverlaps([lot({ id: 'A' }), lot({ id: 'B', fechaInoculacion: '2027-12-01' })], { today: TODAY });
    assert.equal(far.conflicts.length, 0);
    const sk = hc.detectRoomOverlaps([lot({ id: 'A' }), lot({ id: 'X', fechaInoculacion: null }), lot({ id: 'Y', especie: 'Orellana Gris' })], { today: TODAY });
    assert.deepEqual(sk.skipped.map((s) => s.reason).sort(), ['especie_sin_perfil', 'sin_fecha_inoculacion']);
  });
});
