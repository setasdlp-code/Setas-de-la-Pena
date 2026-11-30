'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');

function load(file, env, modules = {}) {
  const module = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'e2e', file), 'utf8'), {
    module, process: { env }, console: { warn() {} },
    require: name => modules[name] || require(name),
  }, { filename: file });
  return module.exports;
}

function setup(t, env, fail = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'setas-auth-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const state = path.join(dir, 'state.json');
  fs.writeFileSync(state, 'stale prior authenticated state');
  const calls = { launched: 0, closed: 0, snapshots:0, persistenceWaits:0, initScripts:[] };
  const authenticatedState={origins:[{origin:'http://local.test',indexedDB:[{name:'firebaseLocalStorageDb',stores:[{name:'firebaseLocalStorage',records:[{key:'auth',value:{fbase_key:'firebase:authUser:synthetic',value:{uid:'test-uid'}}}]}]}]}]};
  const page = {
    addInitScript: async (fn, arg) => { calls.initScripts.push(arg); },
    goto: async () => { if (fail) throw Error('sensitive mocked browser error'); },
    locator: () => ({ waitFor: async () => {}, fill: async () => {}, click: async () => {} }),
    evaluate: async () => {
      calls.persistenceWaits++;
      return calls.persistenceWaits>1;
    },
    context: () => ({ storageState: async options => {
      assert.equal(options.indexedDB, true);
      calls.snapshots++;
      assert.equal(calls.persistenceWaits,2,'Auth must be durable before exporting the session');
      fs.writeFileSync(options.path,JSON.stringify(authenticatedState));
      return authenticatedState;
    } }),
  };
  const chromium = { launch: async () => {
    calls.launched++;
    return { newPage: async () => page, close: async () => { calls.closed++; } };
  } };
  const policy = load('auth-policy.cjs', env);
  const run = load('global-setup.js', env, { '@playwright/test': { chromium }, './auth-storage.cjs':require('./e2e/auth-storage.cjs'), './auth-policy.cjs': policy, './app-check-debug.cjs': load('app-check-debug.cjs', env) });
  return { run: () => run({ projects: [{ use: { baseURL: 'http://local.test', storageState: state } }] }), state, calls };
}

test('release validation fails without either credential and clears stale sessions before launch', async t => {
  for (const credentials of [{}, { E2E_TEST_EMAIL: 'fake@example.invalid' }, { E2E_TEST_PASSWORD: 'fake-only' }]) {
    const s = setup(t, { ...credentials, E2E_REQUIRE_AUTH: 'true' });
    await assert.rejects(s.run, /requiere E2E_TEST_EMAIL y E2E_TEST_PASSWORD/);
    assert.equal(fs.existsSync(s.state), false);
    assert.equal(s.calls.launched, 0);
  }
});

test('optional local runs explicitly skip absent credentials and replace stale auth state with an empty session', async t => {
  const env = {};
  const s = setup(t, env);
  await s.run();
  assert.equal(env.E2E_AUTH_UNAVAILABLE, 'true');
  assert.deepEqual(JSON.parse(fs.readFileSync(s.state)), { cookies: [], origins: [] });
  assert.equal(s.calls.launched, 0);
});

test('provided credentials with a failed login fail both optional and release runs without leaking browser error text', async t => {
  for (const required of ['false', 'true']) {
    const env = { E2E_REQUIRE_AUTH: required, E2E_TEST_EMAIL: 'fake@example.invalid', E2E_TEST_PASSWORD: 'fake-only' };
    const s = setup(t, env, true);
    await assert.rejects(s.run, error => {
      assert.match(error.message, /validación ha fallado/);
      assert.doesNotMatch(error.message, /sensitive|fake-only/);
      return true;
    });
    assert.equal(env.E2E_AUTH_UNAVAILABLE, undefined);
    assert.equal(fs.existsSync(s.state), false);
    assert.equal(s.calls.closed, 1);
  }
});

test('APP_CHECK_DEBUG_TOKEN is set before the app loads and never appears in a failure message', async t => {
  const ok = { E2E_REQUIRE_AUTH: 'true', E2E_TEST_EMAIL: 'fake@example.invalid', E2E_TEST_PASSWORD: 'fake-only', APP_CHECK_DEBUG_TOKEN: 'secret-debug-token' };
  const s = setup(t, ok);
  await s.run();
  assert.deepEqual(s.calls.initScripts, ['secret-debug-token']);

  const failing = { ...ok };
  const f = setup(t, failing, true);
  await assert.rejects(f.run, error => {
    assert.doesNotMatch(error.message, /secret-debug-token/);
    assert.doesNotMatch(error.message, /APP_CHECK_DEBUG_TOKEN/, 'with a token configured the hint is not shown');
    return true;
  });

  const noToken = { E2E_REQUIRE_AUTH: 'true', E2E_TEST_EMAIL: 'fake@example.invalid', E2E_TEST_PASSWORD: 'fake-only' };
  const n = setup(t, noToken, true);
  await assert.rejects(n.run, /Sin APP_CHECK_DEBUG_TOKEN/);
  assert.deepEqual(n.calls.initScripts, []);
});

test('successful login resets an inherited skip flag and saves IndexedDB auth state', async t => {
  const env = { E2E_REQUIRE_AUTH: 'true', E2E_AUTH_UNAVAILABLE: 'true', E2E_TEST_EMAIL: 'fake@example.invalid', E2E_TEST_PASSWORD: 'fake-only' };
  const s = setup(t, env);
  await s.run();
  assert.equal(env.E2E_AUTH_UNAVAILABLE, undefined);
  assert.deepEqual(JSON.parse(fs.readFileSync(s.state)), { origins: [{origin:'http://local.test',indexedDB:[{name:'firebaseLocalStorageDb',stores:[{name:'firebaseLocalStorage',records:[{key:'auth',value:{fbase_key:'firebase:authUser:synthetic',value:{uid:'test-uid'}}}]}]}]}] });
  assert.equal(s.calls.persistenceWaits,2);
  assert.equal(s.calls.snapshots,1);
  assert.equal(s.calls.closed, 1);
});

test('a required session cannot be skipped, and a session lost after setup fails the real helper', async () => {
  const policy = load('auth-policy.cjs', { E2E_REQUIRE_AUTH: 'true', E2E_AUTH_UNAVAILABLE: 'true' });
  assert.throws(() => policy.skipIfAuthUnavailable({ skip() { assert.fail('release must not skip'); } }), /requiere una sesión/);
  const helper = load('helpers.js', {}, { './auth-policy.cjs': load('auth-policy.cjs', {}), '@playwright/test': { test: { skip() { assert.fail('lost session must not skip'); } } } });
  await assert.rejects(() => helper.openApp({ goto: async () => {}, locator: () => ({ waitFor: async () => { throw Error('session lost'); } }) }), /session lost/);
});
