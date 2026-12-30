'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { INGS } = require('./substrate-catalog.js');
const { buildPassport } = require('./formulation-passport.js');

const recipe = [{ id: 'paja_trigo', p: 100 }];
const lot = { ingredienteId: recipe[0].id, activo: true, cantidadKgDisponible: 2, precioPorKgCOP: 1500 };
const field = (row, label) => row.fields.find(f => f.label === label);

test('conserva el orden y los porcentajes sin modificar la receta ni inventar datos', () => {
  assert.deepEqual(buildPassport(), []);
  const input = { recipe: [{ id: 'x', p: 33 }, { id: 'yeso', p: 67 }, { id: 'y', p: 0 }], ingredients: INGS };
  const before = JSON.stringify(input);
  const rows = buildPassport(input);
  assert.deepEqual(rows.map(r => [r.id, r.p]), [['x', 33], ['yeso', 67]]);
  assert.equal(rows[0].name, 'x');
  assert.equal(rows[0].missingPrice, true);
  assert.equal(field(rows[1], 'C:N'), undefined);
  assert.deepEqual(buildPassport(input), rows);
  assert.equal(JSON.stringify(input), before);
});

test('el precio ponderado de Bodega es independiente del catálogo y excluye lotes sin stock', () => {
  const invLotes = [lot, { ...lot, cantidadKgDisponible: '1', precioPorKgCOP: 3000 },
    { ...lot, activo: false }, { ...lot, cantidadKgDisponible: 0 }, { ...lot, ingredienteId: 'otro' }];
  const [row] = buildPassport({ recipe, ingredients: INGS, invLotes });
  assert.equal(row.lotCount, 2);
  assert.equal(row.missingPrice, false);
  assert.equal(field(row, 'Precio en Bodega').value, '2.000 COP/kg');
  assert.equal(field(row, 'Precio de catálogo').value, '2.500 COP/kg');
  assert.ok(row.fields.every(f => f.measured === false));
});

test('no promedia precios incompletos como si fueran cero', () => {
  for (const precioPorKgCOP of [0, null, undefined, '', -1, Infinity]) {
    const [row] = buildPassport({ recipe, invLotes: [lot, { ...lot, precioPorKgCOP }] });
    assert.equal(row.missingPrice, true);
    assert.equal(field(row, 'Precio en Bodega').value, 'Sin dato');
  }
});

test('solo la humedad explícita del operador se identifica como medida', () => {
  for (const [value, measured] of [['0', true], ['', false], [null, false], [' ', false], [93, false]]) {
    const [row] = buildPassport({ recipe, ingredients: INGS, moistureOverrides: { paja_trigo: value } });
    const humidity = field(row, 'Humedad');
    assert.equal(humidity.measured, measured);
    assert.equal(humidity.value, measured ? '0 %' : '12 %');
  }
});

test('las referencias bibliográficas y los supuestos no son mediciones del lote', () => {
  const [grass, pellets] = buildPassport({ ingredients: INGS, recipe: [
    { id: 'kikuyo', p: 50 }, { id: 'pellets_weber_hickory', p: 50 }] });
  assert.match(field(grass, 'Nitrógeno').source, /Derivado.*Feedipedia/);
  assert.match(field(pellets, 'Carbono').source, /Estimado.*Hipótesis/);
  assert.ok([...grass.fields, ...pellets.fields].every(f => !f.measured));
});

test('una medición exige método y fuente de medición identificada', () => {
  for (const type of ['measurement', 'literature', undefined]) {
    const provenance = { version: 1, sources: { ref: { type, label: 'Ensayo de prueba' } },
      claims: [{ fields: ['n'], method: 'measured', sourceIds: ['ref'], confidence: 'unknown' }] };
    const [row] = buildPassport({ recipe, ingredients: [{ id: recipe[0].id, n: 1, provenance }] });
    assert.equal(field(row, 'Nitrógeno').measured, type === 'measurement');
  }
});

test('la API del navegador acepta el registro tardío de inventario y coincide con CommonJS', () => {
  const browser = {};
  const source = require('node:fs').readFileSync(require.resolve('./formulation-passport.js'), 'utf8');
  require('node:vm').runInNewContext(source, browser);
  browser.SetasInventario = require('./inventario.js');
  const input = { ingredients: INGS, recipe, invLotes: [lot] };
  assert.deepEqual(structuredClone(browser.SetasPassport.buildPassport(input)), buildPassport(input));
});

test('el cero del catálogo no implica adquisición gratuita', () => {
  const [row] = buildPassport({ recipe: [{ id: 'sms', p: 100 }], ingredients: INGS });
  assert.equal(field(row, 'Precio de catálogo'), undefined);
  assert.equal(row.missingPrice, true);
});
