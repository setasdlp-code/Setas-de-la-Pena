'use strict';
// El token de depuración de App Check para los E2E viene de APP_CHECK_DEBUG_TOKEN
// y se fija antes de que cargue la app; nunca se imprime.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { appCheckDebugToken, applyAppCheckDebugToken } = require('./e2e/app-check-debug.cjs');

function fakePage() {
  const scripts = [];
  return { scripts, async addInitScript(fn, arg) { scripts.push({ fn, arg }); } };
}

test('sin APP_CHECK_DEBUG_TOKEN no inyecta nada', async () => {
  assert.equal(appCheckDebugToken({}), null);
  assert.equal(appCheckDebugToken({ APP_CHECK_DEBUG_TOKEN: '   ' }), null);
  const page = fakePage();
  assert.equal(await applyAppCheckDebugToken(page, {}), false);
  assert.equal(page.scripts.length, 0);
});

test('con APP_CHECK_DEBUG_TOKEN fija el token global antes de cargar la app', async () => {
  const page = fakePage();
  assert.equal(await applyAppCheckDebugToken(page, { APP_CHECK_DEBUG_TOKEN: ' abc-123 ' }), true);
  assert.equal(page.scripts.length, 1);
  const g = {};
  page.scripts[0].fn.call(null, page.scripts[0].arg, g);
  assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, 'abc-123');
});
