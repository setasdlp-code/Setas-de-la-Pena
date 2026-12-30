'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { run } = require('./scripts/prelaunch.cjs');

const missing = { status:1, stderr:'NO_CORPUS (exit 1)' };
const ok = { status:0 };
test('el ensayo separa ausencia de evidencia, fallos y éxito técnico', () => {
  assert.equal(run(()=>ok).exitCode,0);
  const pending = run(([file])=>file==='perito-regression-report.js' ? missing : ok);
  assert.equal(pending.exitCode,2);
  assert.equal(pending.checks.filter(c=>c.status==='sin_corpus').length,1);
  for (const status of [1,2,3,4,null]) {
    assert.equal(run(([file])=>file==='perito-regression-report.js' ? {status} : ok).exitCode,1);
  }
});
test('un fallo de software prevalece y el ensayo continúa hasta el último control', () => {
  const report = run(([file])=>file==='perito-regression-report.js' ? missing :
    file==='e2e/lot-lifecycle.browser.cjs' ? {status:null,signal:'SIGTERM'} : ok);
  assert.equal(report.exitCode,1);
  assert.equal(report.checks.find(c=>c.status==='fallo').detail,'SIGTERM');
  assert.equal(report.checks.at(-1).status,'sin_corpus');
});
