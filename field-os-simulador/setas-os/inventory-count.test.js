'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { stockActual } = require('./inventario.js');

const lote = (extra) => ({
  id: 'x', ingredienteId: 'paja_trigo', cantidadKgTotal: 10, cantidadKgDisponible: 10,
  precioPorKgCOP: 1000, fechaIngreso: '2026-10-01', activo: true, ...extra,
});

const { formatKg, parseCantidad, corregirExistencias, movimientoConteo, ultimoConteo } = require('./inventory-count.js');

test('formatKg conserva los gramos y deja al menos un decimal', () => {
  assert.deepEqual([0.238, 2.345, 10, 2.5, 0, null].map(formatKg), ['0.238', '2.345', '10.0', '2.5', '0.0', '0.0']);
});

test('parseCantidad: vacío, texto y negativos no son cero', () => {
  assert.deepEqual(['', '  ', 'abc', '-1', '1e3', null].map(parseCantidad), [null, null, null, null, null, null]);
  assert.deepEqual(['0', '2,5', '0.2384', 7].map(parseCantidad), [0, 2.5, 0.238, 7]);
});

const dosLotes = () => [
  lote({ id: 'a', cantidadKgTotal: 4, cantidadKgDisponible: 4, precioPorKgCOP: 1000 }),
  lote({ id: 'b', cantidadKgTotal: 6, cantidadKgDisponible: 6, precioPorKgCOP: 2000 }),
];

test('corregirExistencias reparte el total exacto y conserva el precio de cada lote', () => {
  for (const kg of [7.333, 0.001, 0, 12.5]) {
    const lotes = dosLotes();
    const upd = corregirExistencias(lotes, 'paja_trigo', { kg });
    assert.equal(Math.round(stockActual('paja_trigo', upd) * 1000), Math.round(kg * 1000));
    assert.deepEqual(upd.map((l) => l.precioPorKgCOP), [1000, 2000]);
    assert.ok(upd.every((l) => l.cantidadKgDisponible >= 0 && l.cantidadKgDisponible <= l.cantidadKgTotal));
    assert.deepEqual(lotes, dosLotes());
  }
});

test('corregirExistencias sin kg no toca cantidades', () => {
  const upd = corregirExistencias(dosLotes(), 'paja_trigo', { precio: 1500 });
  assert.deepEqual(upd.map((l) => [l.cantidadKgDisponible, l.precioPorKgCOP]), [[4, 1500], [6, 1500]]);
});

test('corregirExistencias al reasignar conserva el stock del destino', () => {
  const lotes = [...dosLotes(), lote({ id: 'c', ingredienteId: 'cal', cantidadKgDisponible: 3 })];
  const upd = corregirExistencias(lotes, 'paja_trigo', { kg: 8, nuevoId: 'cal' });
  assert.equal(stockActual('cal', upd), 11);
  assert.equal(stockActual('paja_trigo', upd), 0);
});

test('corregirExistencias abre un lote si no queda ninguno activo', () => {
  const upd = corregirExistencias([lote({ id: 'a', activo: false })], 'paja_trigo', { kg: 2, loteId: 'm', fecha: '2026-12-30' });
  assert.equal(stockActual('paja_trigo', upd), 2);
  assert.equal(upd[1].id, 'm');
});

test('movimientoConteo registra la diferencia y ultimoConteo devuelve el más reciente', () => {
  const base = { ingredienteId: 'cal', kgAntes: 1, kgContado: 0.238, fecha: '2026-12-30' };
  const m1 = movimientoConteo({ ...base, metodo: 'bascula', at: 1 });
  const m2 = movimientoConteo({ ...base, metodo: 'a_ojo', at: 2 });
  assert.equal(m1.kgDiferencia, -0.762);
  assert.equal(ultimoConteo('cal', [m2, m1, { tipo: 'entrada', ingredienteId: 'cal', timestamp: 9 }]), m2);
  assert.equal(ultimoConteo('yeso', [m1]), null);
  assert.throws(() => movimientoConteo({ ...base, metodo: 'otro', at: 3 }));
});

test('movimientosBaja registra los kg de cada lote activo y omite los vacíos', () => {
  const { movimientosBaja } = require('./inventory-count.js');
  const lote = (id, kg, activo = true, ingredienteId = 'yeso') => ({ id, ingredienteId, cantidadKgDisponible: kg, activo });
  const movs = movimientosBaja([lote('a', 2.5), lote('b', 0), lote('c', 1, false), lote('d', 9, true, 'cal')], 'yeso', { fecha: '2026-12-30', at: 7 });
  assert.deepEqual(movs.map((m) => [m.id, m.tipo, m.kgMovidos]), [['mov_baja_7_a', 'baja_stock', 2.5]]);
});

test('resumenBajas junta los lotes de una misma baja y ordena de más reciente a más antigua', () => {
  const { resumenBajas } = require('./inventory-count.js');
  const mov = (timestamp, ingredienteId, kgMovidos, extra) => ({ tipo: 'baja_stock', timestamp, ingredienteId, kgMovidos, fecha: '2026-12-30', ...extra });
  const filas = resumenBajas([mov(1, 'yeso', 2.5), mov(2, 'cal', 0.1), mov(2, 'cal', 0.2), mov(3, 'cal', 9, { deleted: true }), { tipo: 'entrada', timestamp: 4 }]);
  assert.deepEqual(filas.map((f) => [f.ingredienteId, f.kg, f.lotes]), [['cal', 0.3, 2], ['yeso', 2.5, 1]]);
  assert.deepEqual(resumenBajas(), []);
});

test('historialConteos ordena de más reciente a más antiguo sin mutar y omite borrados y otros movimientos', () => {
  const { historialConteos } = require('./inventory-count.js');
  const mov = (timestamp, extra) => ({ tipo: 'conteo_fisico', metodo: 'bascula', timestamp, ...extra });
  const movs = [mov(1), mov(3), mov(2, { deleted: true }), mov(4, { metodo: 'otro' }), { tipo: 'entrada', timestamp: 5 }];
  assert.deepEqual(historialConteos(movs).map((m) => m.timestamp), [3, 1]);
  assert.equal(movs[0].timestamp, 1);
});

test('historialEntradas ordena por fecha, sigue al lote reasignado y acepta entradas manuales', () => {
  const { historialEntradas, movimientoEntradaManual } = require('./inventory-count.js');
  const lote = { id: 'lote_manual_9', ingredienteId: 'yeso', cantidadKgTotal: 1.5, fechaIngreso: '2026-12-30' };
  const compra = { id: 'm1', tipo: 'entrada', loteId: 'l1', ingredienteId: 'cal', cantidadKg: 4, fecha: '2026-12-01', referencia: 'c1' };
  const filas = historialEntradas([compra, movimientoEntradaManual(lote, 9), { ...compra, id: 'm2', deleted: true }], [{ id: 'l1', ingredienteId: 'carbonato_calcio' }]);
  assert.deepEqual(filas.map((f) => [f.ingredienteId, f.cantidadKg, f.referencia]), [['yeso', 1.5, 'ajuste_manual'], ['carbonato_calcio', 4, 'c1']]);
});

test('movimientoCorreccion registra el cambio de kg, no cuenta como conteo y omite lo que no cambia', () => {
  const { movimientoCorreccion, historialCorrecciones, ultimoConteo } = require('./inventory-count.js');
  const base = { ingredienteId: 'yeso', kgAntes: 2.345, fecha: '2026-12-30', at: 5 };
  const m = movimientoCorreccion({ ...base, kgDespues: 0 });
  assert.deepEqual([m.tipo, m.kgDespues, m.kgDiferencia], ['correccion_stock', 0, -2.345]);
  assert.equal(movimientoCorreccion({ ...base, kgDespues: 2.3450001 }), null);
  assert.equal(ultimoConteo('yeso', [m]), null);
  assert.deepEqual(historialCorrecciones([{ ...m, timestamp: 1 }, m]).map((x) => x.timestamp), [5, 1]);
});

test('resumenConsumos suma lo que un lote tomó de varios lotes de Bodega, con los movimientos reales', () => {
  const { resumenConsumos } = require('./inventory-count.js');
  const { buildConsumptionOp, applyLocal } = require('./inventory-consumption.js');
  const stock = [{ id: 'a', ingredienteId: 'pellet', cantidadKgDisponible: 2, activo: true }, { id: 'b', ingredienteId: 'pellet', cantidadKgDisponible: 5, activo: true }];
  const plan = { allocations: [{ ingredientId: 'pellet', lotId: 'a', quantity: 2, unidad: 'kg' }, { ingredientId: 'pellet', lotId: 'b', quantity: 1.25, unidad: 'kg' }], shortfalls: [] };
  const op = buildConsumptionOp({ loteId: 'L', codigo: 'SDP-1', plan, createdAt: 9 });
  const { movimientos } = applyLocal(stock, op, { fecha: '2026-12-30' });
  assert.equal(movimientos.length, 2);
  assert.deepEqual(resumenConsumos(movimientos, stock).map((c) => [c.ingredienteId, c.lote, c.cantidad, c.unidad, c.fecha]), [['pellet', 'SDP-1', 3.25, 'kg', '2026-12-30']]);
});

test('resumenConsumos identifica por id un lote sin código', () => {
  const { resumenConsumos } = require('./inventory-count.js');
  const fila = resumenConsumos([{ id: 'mov_lote_bit_lote_77_0', tipo: 'consumo_lote', ingredienteId: 'yeso', kgMovidos: 1, timestamp: 1 }])[0];
  assert.equal(fila.lote, 'bit_lote_77');
});

test('movimientoReasignacion guarda origen, destino y kg; el historial va de más reciente a más antiguo', () => {
  const { movimientoReasignacion, historialReasignaciones } = require('./inventory-count.js');
  const mov = (at) => movimientoReasignacion({ ingredienteId: 'yeso', nuevoId: 'cal', kg: 2.3451, fecha: '2026-12-30', at });
  const filas = historialReasignaciones([mov(1), mov(2), { ...mov(3), deleted: true }, { tipo: 'entrada' }]);
  assert.deepEqual(filas.map((m) => [m.timestamp, m.ingredienteId, m.ingredienteNuevoId, m.kgMovidos]), [[2, 'yeso', 'cal', 2.345], [1, 'yeso', 'cal', 2.345]]);
});

test('movimientoPrecio guarda antes y ahora, trata cero como sin precio y omite lo que no cambia', () => {
  const { movimientoPrecio, historialPrecios } = require('./inventory-count.js');
  const base = { ingredienteId: 'yeso', precioAntes: 700, fecha: '2026-12-30', at: 5 };
  const m = movimientoPrecio({ ...base, precioNuevo: 900 });
  assert.deepEqual([m.precioAntes, m.precioNuevo], [700, 900]);
  assert.equal(movimientoPrecio({ ...base, precioNuevo: 0 }).precioNuevo, null);
  assert.equal(movimientoPrecio({ ...base, precioNuevo: 700 }), null);
  assert.equal(movimientoPrecio({ ...base, precioAntes: '', precioNuevo: 0 }), null);
  assert.deepEqual(historialPrecios([{ ...m, timestamp: 1 }, m, { ...m, deleted: true }]).map((x) => x.timestamp), [5, 1]);
});
