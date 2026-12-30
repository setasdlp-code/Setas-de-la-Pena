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
