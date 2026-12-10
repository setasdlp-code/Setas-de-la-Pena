'use strict';
// Compuerta de CI del corpus: solo el código 1 (NO_CORPUS, archivo ausente) se
// tolera. Un corpus sucio (3), una regresión (2) o un error operativo (4) bloquean.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const GATE = path.join(__dirname, 'scripts', 'ci-corpus-gate.sh');
const gate = (...args) => spawnSync('sh', [GATE, ...args], { encoding: 'utf8' });

test('código 0 (corpus evaluado sin regresión) continúa', () => {
  assert.equal(gate('0').status, 0);
});

test('código 1 (NO_CORPUS) continúa y deja NO_CORPUS y exit 1 visibles', () => {
  const r = gate('1');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /NO_CORPUS/);
  assert.match(r.stdout, /exit 1/);
});

test('código 3 (corpus sucio) BLOQUEA: no se tolera un corpus defectuoso', () => {
  const r = gate('3');
  assert.equal(r.status, 3);
  assert.doesNotMatch(r.stdout, /NO_CORPUS/);
});

test('código 2 (regresión) bloquea', () => {
  assert.equal(gate('2').status, 2);
});

test('código 4 (error operativo) bloquea', () => {
  assert.equal(gate('4').status, 4);
});

test('código inesperado o ausente bloquea', () => {
  assert.notEqual(gate('7').status, 0);
  assert.notEqual(gate().status, 0);
  assert.notEqual(gate('').status, 0);
});

test('el workflow de CI pasa el código del reporte por la compuerta', () => {
  const wf = require('node:fs').readFileSync(
    path.join(__dirname, '..', '..', '.github', 'workflows', 'field-os-simulador-quality.yml'), 'utf8');
  assert.match(wf, /ci-corpus-gate\.sh/);
  assert.doesNotMatch(wf, /Sin corpus de campo::No hay GROUND_TRUTH_CORPUS[^\n]*\n\s*exit 0/);
});
