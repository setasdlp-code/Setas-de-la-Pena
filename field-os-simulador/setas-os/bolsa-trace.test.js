'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const trace = require('./bolsa-trace.js');
const sync = require('./device-sync.js');

const actor = { uid: 'UID-A', name: 'Sebastián' };
const secondActor = { uid: 'UID-B', name: 'Operaria' };
const bags = ['B07', 'B08'].map(id => ({ id, loteId: 'P1', codigo: 'P1-' + id }));
const fecha = '2026-12-03';
const at = (minute) => `${fecha}T15:${minute}:00Z`;
const event = (type, bagIds, data, minute, who = actor) =>
  trace.makeEvent({ type, bagIds, data, actor: who, at: at(minute) });
const cycle = (bagIds, minute, configId = '') => event('carga', bagIds, {
  fecha: at(minute), configId, presion: 0, mantenimientoMin: '', indicador: 'registrado',
}, minute);

test('la tanda puede contener dos bolsas en cargas distintas y el lote por fecha conserva sus códigos', () => {
  const tanda = event('tanda', ['B07', 'B08'], { fecha, ph: 0, nota: '' }, '00');
  const c1 = cycle(['B07'], '01');
  const c2 = cycle(['B08'], '01', 'CONF-1');
  const inoc1 = event('inoculacion', ['B07'], { fecha }, '02');
  const inoc2 = event('inoculacion', ['B08'], { fecha: '2026-12-04' }, '02');
  const posicion = event('posicion', ['B07'], { posicion: 'Estante 2, izq.' }, '03');
  const color = event('pardeamiento', ['B07'], { fecha, observacion: 'Pardeamiento parcial' }, '04');
  const saved = JSON.parse(JSON.stringify([inoc2, c2, color, tanda, c1, posicion, inoc1, c1]));
  const p = trace.project({ id: 'P1', traceEvents: saved }, bags);
  assert.notEqual(c1.id, c2.id);
  assert.equal(p.tandas[0].ph, 0);
  assert.equal(p.tandas[0].nota, undefined);
  assert.equal(p.cargas.find(c => c.id === c1.id).presion, 0);
  assert.equal(p.cargas.find(c => c.id === c1.id).mantenimientoMin, undefined);
  assert.deepEqual(p.bags.map(b => b.tandaId), [tanda.id, tanda.id]);
  assert.deepEqual(p.bags.map(b => b.cargaId), [c1.id, c2.id]);
  assert.equal(p.bags[0].posicion, 'Estante 2, izq.');
  assert.deepEqual(p.bags[0].pardeamiento.map(({ fecha, observacion }) => ({ fecha, observacion })), [
    { fecha, observacion: 'Pardeamiento parcial' },
  ]);
  assert.deepEqual(p.lots.map(({ id, bagIds }) => ({ id, bagIds })), [
    { id: 'P1:2026-12-03', bagIds: ['B07'] },
    { id: 'P1:2026-12-04', bagIds: ['B08'] },
  ]);
  assert.deepEqual(p.bags.map(({ id, codigo }) => ({ id, codigo })), bags.map(({ id, codigo }) => ({ id, codigo })));
  assert.equal(p.history.length, 7);
});

test('una carga física posterior muestra pendiente aunque la anterior haya sido liberada', () => {
  const c1 = cycle(['B07'], '01', 'CONFIG-1');
  const c2 = cycle(['B08'], '02');
  const release = event('liberacion', [], { cargaId: c1.id, decision: 'liberada', fecha, nota: 'Evidencia revisada' }, '03');
  const c3 = cycle(['B07'], '04');
  const correction = event('correccion', ['B08'], {
    field: 'cargaId', targetId: c1.id, reason: 'Verificada la hoja de carga',
  }, '05', secondActor);
  const p = trace.project({ id: 'P1', traceEvents: [c1, c2, release, c3, correction] }, bags);
  assert.equal(p.bags[0].cargaId, c3.id);
  assert.equal(p.bags[0].estadoLiberacion, 'pendiente');
  assert.equal(p.bags[1].cargaId, c1.id);
  assert.equal(p.bags[1].estadoLiberacion, 'liberada');
  assert.deepEqual(p.cargas[0].liberacion, { ...release.data, actor, at: release.at });
  assert.deepEqual(p.history.find(e => e.id === c3.id).changes[0], { bagId: 'B07', field: 'cargaId', before: c1.id, after: c3.id });
  assert.deepEqual(p.history[0].changes[0], { bagId: 'B08', field: 'cargaId', before: c2.id, after: c1.id });
  assert.deepEqual(p.history[0].actor, secondActor);
  assert.throws(() => trace.makeEvent({ type: 'liberacion', data: release.data }), /identificar/);
  assert.throws(() => event('liberacion', [], { ...release.data, fecha: '2026-02-30' }, '03'), /fecha/);
});

test('primer contacto fusiona eventos concurrentes y encola sólo los que faltan', () => {
  const localEvent = cycle(['B07'], '01');
  const remoteEvent = cycle(['B08'], '02');
  const plan = sync.planSnapshot({
    collection: 'bitacora_lotes',
    docs: [{ id: 'P1', traceEvents: [remoteEvent] }],
    read: key => key === 'sdp_bit_lotes' ? [{ id: 'P1', traceEvents: [localEvent] }] : [],
  });
  assert.deepEqual(plan.entries.find(([key]) => key === 'sdp_bit_lotes')[1][0].traceEvents, [localEvent, remoteEvent]);
  assert.deepEqual(plan.ops, [{
    type: 'actualizarLote', key: 'traza:P1:' + localEvent.id, args: ['P1', { traceEvents: [localEvent] }],
  }]);
});

test('el registro diario es independiente por incubadora y distingue cero de sin dato', () => {
  const r1 = event('sala', [], { fecha: at('01'), salaId: 'INC-1', aireMin: 0, nucleo: '' }, '01');
  const r2 = event('sala', [], { fecha: at('01'), salaId: 'INC-2', nucleo: 0 }, '01');
  assert.deepEqual(trace.roomLogs([r1, r2, r1], 'INC-1'), [r1]);
  assert.equal(r1.data.aireMin, 0);
  assert.equal(r1.data.nucleo, undefined);
  assert.equal(r2.data.nucleo, 0);
});
