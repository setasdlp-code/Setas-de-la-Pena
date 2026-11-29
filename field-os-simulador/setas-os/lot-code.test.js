'use strict';
// Código de lote SDP-AAMMDD-ESP-Rnn (DEC-028): fecha de Bogotá, secuencia sin
// colisiones y detección de duplicados tras sincronizar.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  bogotaDate, parseLotCode, nextLotSeq, suggestLotCode,
  lotCodeConflict, lotCodeConflictMessage, findDuplicateLotCodes,
} = require('./bitacora-model.js');

const lot = (id, codigo, extra = {}) => ({ id, codigo, ...extra });

test('bogotaDate: inoculación a las 20:30 en Bogotá conserva la fecha local (UTC ya es el día siguiente)', () => {
  // 2026-12-15 20:30 en Bogotá = 2026-12-16T01:30Z
  const late = Date.parse('2026-12-16T01:30:00Z');
  assert.equal(new Date(late).toISOString().slice(0, 10), '2026-12-16');
  assert.equal(bogotaDate(late), '2026-12-15');
  assert.equal(bogotaDate(new Date(late)), '2026-12-15');
  assert.equal(bogotaDate('2026-12-16T01:30:00Z'), '2026-12-15');
  // 19:00 en punto ya es medianoche UTC
  assert.equal(bogotaDate(Date.parse('2026-12-16T00:00:00Z')), '2026-12-15');
  assert.equal(bogotaDate(Date.parse('2026-12-16T05:00:00Z')), '2026-12-16');
});

test('bogotaDate: una fecha de calendario se toma tal cual; entrada inválida da null', () => {
  assert.equal(bogotaDate('2026-12-15'), '2026-12-15');
  assert.equal(bogotaDate(''), null);
  assert.equal(bogotaDate('no-fecha'), null);
});

test('suggestLotCode: sin fechaInoculacion usa la fecha de Bogotá de "ahora", no la UTC', () => {
  const now = Date.parse('2026-12-16T02:10:00Z'); // 21:10 del 15 en Bogotá
  assert.equal(suggestLotCode({ speciesCode: 'SHI', now, lots: [] }), 'SDP-261215-SHI-R01');
});

test('suggestLotCode: fechaInoculacion manda sobre "ahora"', () => {
  const now = Date.parse('2026-12-20T15:00:00Z');
  assert.equal(suggestLotCode({ speciesCode: 'SHI', fechaInoculacion: '2026-12-15', now, lots: [] }), 'SDP-261215-SHI-R01');
});

test('suggestLotCode: especie sin código usa EXP', () => {
  assert.equal(suggestLotCode({ speciesCode: undefined, fechaInoculacion: '2026-12-15' }), 'SDP-261215-EXP-R01');
});

test('hueco por borrado: R01, R03 vivos (R02 borrado) → R04, no R03 como daba lotes.length+1', () => {
  const lots = [lot('A', 'SDP-261201-OST-R01'), lot('C', 'SDP-261203-OST-R03')];
  assert.equal(lots.length + 1, 3); // generador anterior: colisiona con R03
  assert.equal(nextLotSeq(lots), 4);
  assert.equal(suggestLotCode({ speciesCode: 'SHI', fechaInoculacion: '2026-12-15', lots }), 'SDP-261215-SHI-R04');
});

test('borrado del último lote: su código retirado no se reutiliza', () => {
  const lots = [lot('A', 'SDP-261201-OST-R01')];
  const retiredCodes = ['SDP-261202-OST-R02'];
  assert.equal(suggestLotCode({ speciesCode: 'SHI', fechaInoculacion: '2026-12-15', lots, retiredCodes }), 'SDP-261215-SHI-R03');
});

test('la secuencia es global (no por fecha ni especie) e ignora códigos fuera de formato y lápidas', () => {
  const lots = [
    lot('A', 'SDP-261201-OST-R07'),
    lot('B', 'SDP-261215-SHI-R02'),
    lot('C', 'L-2026-047'),
    lot('D', 'SDP-261216-SHI-R40', { deleted: true }),
  ];
  assert.equal(nextLotSeq(lots), 8);
});

test('parseLotCode admite Rnn de tres dígitos y normaliza espacios/minúsculas', () => {
  assert.deepEqual(parseLotCode(' sdp-261215-shi-r100 '), { fecha: '261215', especie: 'SHI', seq: 100 });
  assert.equal(parseLotCode('SDP-261215-SHI-R1'), null);
  assert.equal(parseLotCode('SDP-261215-SHI-R01-B03'), null);
});

test('lotCodeConflict: rechaza un código de otro lote vivo y uno retirado; ignora el propio lote', () => {
  const lots = [lot('A', 'SDP-261215-SHI-R01'), lot('Z', 'SDP-261215-SHI-R09', { deleted: true })];
  const hit = lotCodeConflict('sdp-261215-shi-r01 ', lots);
  assert.equal(hit.kind, 'lote');
  assert.equal(hit.lote.id, 'A');
  assert.equal(lotCodeConflict('SDP-261215-SHI-R01', lots, { excludeId: 'A' }), null);
  assert.equal(lotCodeConflict('SDP-261215-SHI-R09', lots), null); // lápida remota no cuenta como vivo
  assert.equal(lotCodeConflict('SDP-261202-OST-R02', lots, { retiredCodes: ['SDP-261202-OST-R02'] }).kind, 'retirado');
  assert.equal(lotCodeConflict('', lots), null);
  assert.match(lotCodeConflictMessage('X', { kind: 'lote' }), /ya pertenece/);
  assert.match(lotCodeConflictMessage('X', { kind: 'retirado' }), /eliminado/);
});

test('findDuplicateLotCodes: dos equipos sin conexión con el mismo Rnn → conserva el creado primero', () => {
  const lots = [
    lot('BIT_200', 'SDP-261215-SHI-R03', { createdAt: '2026-12-15T21:00:00.000Z' }), // equipo B
    lot('BIT_100', 'SDP-261215-SHI-R03', { createdAt: '2026-12-15T14:00:00.000Z' }), // equipo A
    lot('BIT_050', 'SDP-261214-SHI-R02', { createdAt: '2026-12-14T14:00:00.000Z' }),
  ];
  const dups = findDuplicateLotCodes(lots);
  assert.equal(dups.length, 1);
  assert.equal(dups[0].codigo, 'SDP-261215-SHI-R03');
  assert.equal(dups[0].keeper.id, 'BIT_100');
  assert.deepEqual(dups[0].duplicates.map(l => l.id), ['BIT_200']);
});

test('findDuplicateLotCodes: mismo createdAt desempata por id; lápidas y códigos vacíos no cuentan', () => {
  const at = '2026-12-15T14:00:00.000Z';
  const dups = findDuplicateLotCodes([
    lot('BIT_2', 'SDP-261215-SHI-R03', { createdAt: at }),
    lot('BIT_1', 'sdp-261215-shi-r03', { createdAt: at }),
    lot('BIT_3', 'SDP-261215-SHI-R03', { deleted: true }),
    lot('BIT_4', ''), lot('BIT_5', ''),
  ]);
  assert.equal(dups.length, 1);
  assert.equal(dups[0].keeper.id, 'BIT_1');
  assert.deepEqual(dups[0].duplicates.map(l => l.id), ['BIT_2']);
  assert.deepEqual(findDuplicateLotCodes([lot('A', 'SDP-261215-SHI-R01'), lot('B', 'SDP-261215-SHI-R02')]), []);
});
