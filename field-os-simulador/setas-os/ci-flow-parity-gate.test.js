'use strict';
// Compuerta de CI de la paridad de flujos. La deriva (2) informa sin bloquear:
// dice que el ranking que ve el usuario se movió, no que el cambio sea un
// defecto. Un error operativo (4) sí bloquea. El bloqueo por deriva está a una
// variable de distancia (FLOW_PARITY_BLOCK_ON_DRIFT=1), sin tocar código.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const GATE = path.join(__dirname, 'scripts', 'ci-flow-parity-gate.sh');
const gate = (args, env = {}) =>
  spawnSync('sh', [GATE, ...args], { encoding: 'utf8', env: { ...process.env, ...env } });

const informe = (texto) => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'flowgate-')), 'flow-parity.txt');
  fs.writeFileSync(f, texto);
  return f;
};

test('código 0 (paridad exacta) continúa', () => {
  assert.equal(gate(['0', informe('sin deriva')]).status, 0);
});

test('código 2 (deriva) continúa por defecto y deja la deriva visible', () => {
  const r = gate(['2', informe('~ gris-80-20|A|catalogo|vacio\n  best.score: 84 → 83')]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /deriva/i);
  assert.match(r.stdout, /exit 2/);
});

test('código 2 bloquea cuando FLOW_PARITY_BLOCK_ON_DRIFT=1', () => {
  const r = gate(['2', informe('deriva')], { FLOW_PARITY_BLOCK_ON_DRIFT: '1' });
  assert.equal(r.status, 2);
});

test('la deriva adjunta el informe al resumen del job', () => {
  const resumen = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'flowsum-')), 'summary.md');
  fs.writeFileSync(resumen, '');
  const r = gate(['2', informe('best.score: 84 → 83')], { GITHUB_STEP_SUMMARY: resumen });
  assert.equal(r.status, 0);
  const escrito = fs.readFileSync(resumen, 'utf8');
  assert.match(escrito, /best\.score: 84 → 83/);
});

test('código 4 (error operativo) bloquea', () => {
  assert.equal(gate(['4', informe('fallo')]).status, 4);
});

test('código inesperado o ausente bloquea', () => {
  assert.notEqual(gate(['7', informe('x')]).status, 0);
  assert.notEqual(gate([]).status, 0);
  assert.notEqual(gate(['', informe('x')]).status, 0);
});

test('un informe ausente no rompe la compuerta', () => {
  const r = gate(['2', path.join(os.tmpdir(), 'no-existe-flow-parity.txt')]);
  assert.equal(r.status, 0);
});

test('el workflow pasa el código por la compuerta y corre el informe completo', () => {
  const wf = fs.readFileSync(
    path.join(__dirname, '..', '..', '.github', 'workflows', 'field-os-simulador-quality.yml'), 'utf8');
  assert.match(wf, /ci-flow-parity-gate\.sh/);
  assert.match(wf, /flow-parity-report\.js --baseline=/);
  // Cobertura completa: --quick deja fuera 48 de 64 corridas y toda la bodega.
  assert.doesNotMatch(wf, /flow-parity-report\.js[^\n]*--quick/);
});
