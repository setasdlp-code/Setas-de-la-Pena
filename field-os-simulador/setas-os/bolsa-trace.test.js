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
const cycle = (bagIds, minute, configId = '') => trace.makeEvent({
  type: 'carga', bagIds, actor, at: at(minute), loteCodigo: 'P1',
  data: { fecha: at(minute), configId, presion: 0, mantenimientoMin: '', indicador: 'registrado' },
});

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
  const confirm = event('correccion', ['B07'], {
    field: 'cargaId', targetId: c3.id, previousIds: c1.id, reason: 'Se recargó la bolsa',
  }, '04', secondActor);
  const correction = event('correccion', ['B08'], {
    field: 'cargaId', targetId: c1.id, previousIds: c2.id, reason: 'Verificada la hoja de carga',
  }, '05', secondActor);
  const p = trace.project({ id: 'P1', traceEvents: [c1, c2, release, c3, confirm, correction] }, bags);
  assert.equal(p.bags[0].cargaId, c3.id);
  assert.equal(p.bags[0].estadoLiberacion, 'pendiente');
  assert.equal(p.bags[1].cargaId, c1.id);
  assert.equal(p.bags[1].estadoLiberacion, 'liberada');
  assert.deepEqual(p.cargas[0].liberacion, { ...release.data, actor, at: release.at });
  assert.deepEqual(p.history[0].actor, secondActor);
  assert.equal(p.history[0].id, correction.id);
  assert.throws(() => trace.makeEvent({ type: 'liberacion', data: release.data }), /identificar/);
  assert.throws(() => event('liberacion', [], { ...release.data, fecha: '2026-02-30' }, '03'), /fecha/);
});

test('dos cargas sobre B07 producen conflicto igual en cualquier orden de sincronización', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12');
  const lib = event('liberacion', [], { cargaId: c09.id, decision: 'liberada', fecha, nota: 'ok' }, '13');
  for (const order of [[c09, c12, lib], [lib, c12, c09]]) {
    const b07 = trace.project({ id: 'P1', traceEvents: order }, bags).bags[0];
    assert.equal(b07.cargaId, null);
    assert.deepEqual(b07.cargaConflicto, [c09.id, c12.id].sort());
    assert.equal(b07.estadoLiberacion, 'conflicto');
  }
});
test('la corrección confirma cualquiera de las dos cargas y conserva ambas referencias', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12');
  for (const target of [c09, c12]) {
    const other = target === c09 ? c12 : c09;
    const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: target.id, previousIds: other.id, reason: 'Revisión de planilla' }, '20', secondActor);
    const p = trace.project({ id: 'P1', traceEvents: [fix, c12, c09] }, bags);
    assert.equal(p.bags[0].cargaId, target.id);
    assert.equal(p.bags[0].cargaConflicto, null);
    const h = p.history.find(x => x.id === fix.id);
    assert.equal(h.actor.uid, 'UID-B');
    assert.equal(h.data.previousIds, other.id);
  }
});
test('la corrección de una asignación equivocada sobrevive a la recarga', () => {
  const c01 = cycle(['B07'], '01'); const c02 = cycle(['B08'], '02');
  const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: c02.id, previousIds: c01.id, reason: 'Planilla: estuvo en C02' }, '20', secondActor);
  const saved = JSON.parse(JSON.stringify([fix, c02, c01]));
  const p = trace.project({ id: 'P1', traceEvents: saved }, bags);
  assert.equal(p.bags[0].cargaId, c02.id);
  const h = p.history.find(x => x.id === fix.id);
  assert.equal(h.data.previousIds, c01.id); assert.equal(h.data.reason, 'Planilla: estuvo en C02'); assert.equal(h.actor.uid, 'UID-B');
  const c03 = cycle(['B07'], '30');
  assert.equal(trace.project({ id: 'P1', traceEvents: [...saved, c03] }, bags).bags[0].cargaId, null);
});
test('una tercera reclamación posterior a la corrección reabre el conflicto', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12'); const c14 = cycle(['B07'], '14');
  const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: c09.id, previousIds: c12.id, reason: 'x' }, '20');
  const b07 = trace.project({ id: 'P1', traceEvents: [c09, c12, fix, c14] }, bags).bags[0];
  assert.equal(b07.cargaId, null);
  assert.equal(b07.cargaConflicto.length, 3);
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

test('el código nace completo, con fecha de pared y sufijo del UUID', () => {
  const e = trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), loteCodigo: 'SDP-261212-SHI-R01', data: { fecha: '2026-12-12T09:00' } });
  assert.equal(e.data.codigo, `SDP-261212-SHI-R01-C20261212-0900-${e.id.replace(/-/g, '').slice(0, 4).toUpperCase()}`);
});
test('dos cargas en el mismo minuto conservan su código en cualquier orden', () => {
  const mk = () => trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), loteCodigo: 'L', data: { fecha: '2026-12-12T09:00' } });
  const a = mk(), b = mk();
  for (const order of [[a, b], [b, a]]) {
    const cs = trace.project({ id: 'P1', codigo: 'L', traceEvents: order }, bags).cargas;
    assert.equal(cs.find(c => c.id === a.id).codigo, a.data.codigo);
    assert.equal(cs.find(c => c.id === b.id).codigo, b.data.codigo);
  }
  assert.notEqual(a.data.codigo, b.data.codigo);
});
test('carga histórica sin código no recibe uno calculado', () => {
  const legacy = { ...cycle(['B07'], '01') }; legacy.data = { ...legacy.data }; delete legacy.data.codigo;
  const c = trace.project({ id: 'P1', codigo: 'L', traceEvents: [legacy] }, bags).cargas[0];
  assert.equal(c.codigo, null); assert.equal(c.codigoNoRegistrado, true);
});
test('carga sin código de lote se rechaza', () => {
  assert.throws(() => trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), data: { fecha: '2026-12-12T09:00' } }));
});
test('makeEvent acepta id explícito', () => {
  assert.equal(trace.makeEvent({ type: 'pardeamiento', bagIds: ['B07'], actor, at: at('00'), id: 'X', data: { fecha, observacion: 'o' } }).id, 'X');
});

test('inoculación parcial no completa; completar las activas sí', () => {
  const i07 = event('inoculacion', ['B07'], { fecha }, '01');
  assert.deepEqual(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, bags).pendingIds, ['B08']);
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, bags).complete, false);
  const i08 = event('inoculacion', ['B08'], { fecha: '2026-12-04' }, '02');
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07, i08] }, bags).complete, true);
});
test('una bolsa contaminada no bloquea el cierre y cero activas nunca completa', () => {
  const i07 = event('inoculacion', ['B07'], { fecha }, '01');
  const withCont = [bags[0], { ...bags[1], estado: 'contaminada' }];
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, withCont).complete, true);
  const none = bags.map(b => ({ ...b, estado: 'descartada' }));
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [] }, none).complete, false);
});

test('tras proyectar, una bolsa sin carga queda con cargaId null', () => {
  const projected = trace.project({ id: 'P1', traceEvents: [] }, bags).bags;
  for (const b of projected) assert.equal(b.cargaId, null);
});
test('corregir a una carga desconocida deja rastro en conflicts', () => {
  const c = cycle(['B07'], '01');
  const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: 'NOPE', reason: 'error' }, '02');
  const p = trace.project({ id: 'P1', codigo: 'L', traceEvents: [c, fix] }, bags);
  const h = p.history.find(x => x.id === fix.id);
  assert.deepEqual(h.conflicts, [{ bagId: 'B07', field: 'cargaId', previous: c.id, attempted: 'NOPE' }]);
  assert.equal(p.bags.find(b => b.id === 'B07').cargaId, c.id);
});

test('buildAdditionalBolsas numera desde la mayor bolsa del lote y valida la cantidad', () => {
  const lote = { id: 'L1', codigo: 'SDP-261212-SHI-R01' };
  const nuevas = trace.buildAdditionalBolsas(lote, [], 2, 2, 100);
  assert.deepEqual(nuevas.map(b => [b.id, b.codigo, b.num, b.pesoInicial]), [
    ['BOLSA_100_0', 'SDP-261212-SHI-R01-B01', 1, 2], ['BOLSA_100_1', 'SDP-261212-SHI-R01-B02', 2, 2]]);
  const otras = trace.buildAdditionalBolsas(lote, [...nuevas, { loteId: 'L2', num: 9 }], 1, '', 200);
  assert.equal(otras[0].codigo, 'SDP-261212-SHI-R01-B03');
  assert.equal(otras[0].pesoInicial, null);
  assert.equal(trace.inoculationStatus(lote, otras).pendingIds.length, 1);
  for (const bad of [0, -1, 1.5, '', 'x', 501]) assert.throws(() => trace.buildAdditionalBolsas(lote, [], bad, 2));
});
