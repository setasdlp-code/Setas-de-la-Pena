'use strict';
// App Check debe iniciarse antes de la IA: sin token, Firebase AI Logic del
// proyecto sdlp-os rechaza a Gemini con 401 "App Check token is invalid".
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startAppCheck, isLocalHost } = require('./firebase/app-check.js');

function fakeSdk() {
  const calls = [];
  class ReCaptchaEnterpriseProvider { constructor(key) { this.key = key; } }
  return {
    calls,
    ReCaptchaEnterpriseProvider,
    initializeAppCheck(app, opts) { calls.push({ app, opts }); return { appCheck: true }; },
  };
}

test('inicia App Check con reCAPTCHA Enterprise y la site key', () => {
  const sdk = fakeSdk();
  const app = { name: 'app' };
  const g = {};
  const res = startAppCheck(app, sdk, { siteKey: 'clave-sitio', hostname: 'setas-os.pages.dev', globalObj: g });
  assert.deepEqual(res, { appCheck: true });
  assert.equal(sdk.calls[0].app, app);
  assert.equal(sdk.calls[0].opts.provider.key, 'clave-sitio');
  assert.equal(sdk.calls[0].opts.isTokenAutoRefreshEnabled, true);
  assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, undefined, 'en producción no hay modo depuración');
});

test('en localhost activa el token de depuración', () => {
  for (const hostname of ['localhost', '127.0.0.1', '::1', 'app.localhost']) {
    const g = {};
    startAppCheck({}, fakeSdk(), { siteKey: 'k', hostname, globalObj: g });
    assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, true, hostname);
  }
  assert.equal(isLocalHost('localhost.evil.com'), false);
});

test('sin site key no inicia App Check (y lo avisa)', () => {
  const sdk = fakeSdk();
  const warn = console.warn; console.warn = () => {};
  try { assert.equal(startAppCheck({}, sdk, { siteKey: '' }), null); } finally { console.warn = warn; }
  assert.equal(sdk.calls.length, 0);
});

test('el bootstrap de Auth inicia App Check entre initializeApp y getAuth', () => {
  // El login corre solo con el bootstrap; si App Check se inicia después,
  // signInWithPassword sale sin token y Firebase responde 401.
  const src = fs.readFileSync(path.join(__dirname, 'firebase', 'firebase-auth-bootstrap.js'), 'utf8');
  assert.match(src, /import \* as firebaseAppCheck from "\.\.\/vendor\/firebase\/firebase-app-check\.js"/);
  const app = src.indexOf('initializeApp(firebaseConfig)');
  const check = src.indexOf('startAppCheck(app, firebaseAppCheck');
  const auth = src.indexOf('getAuth(app)');
  assert.ok(app > 0 && check > app && auth > check, 'orden: initializeApp → startAppCheck → getAuth');
});

test('firebase-init.js no vuelve a iniciar App Check y crea la IA después del bootstrap', () => {
  const src = fs.readFileSync(path.join(__dirname, 'firebase', 'firebase-init.js'), 'utf8');
  assert.doesNotMatch(src, /startAppCheck\(/, 'initializeAppCheck dos veces sobre la misma app lanza error');
  assert.match(src, /from "\.\/firebase-auth-bootstrap\.js"/);
  assert.ok(src.indexOf('initSetasAI(app, firebaseAI)') > 0);
});

test('el SDK de App Check vendorizado no carga código desde gstatic', () => {
  const src = fs.readFileSync(path.join(__dirname, 'vendor', 'firebase', 'firebase-app-check.js'), 'utf8');
  assert.ok(!src.includes('gstatic.com'));
});

test('en localhost usa el token de depuración registrado de localStorage (CI)', () => {
  const store = { getItem: (k) => (k === 'sdp_appcheck_debug_token' ? ' token-ci-registrado ' : null) };
  const g = {};
  startAppCheck({}, fakeSdk(), { siteKey: 'k', hostname: '127.0.0.1', globalObj: g, storage: store });
  assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, 'token-ci-registrado');
});

test('fuera de localhost ignora el token de localStorage', () => {
  const store = { getItem: () => 'token-ci-registrado' };
  const g = {};
  startAppCheck({}, fakeSdk(), { siteKey: 'k', hostname: 'setas-os.pages.dev', globalObj: g, storage: store });
  assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, undefined);
});

test('sin token guardado, o si localStorage falla, vuelve a true', () => {
  for (const store of [null, { getItem: () => '' }, { getItem: () => { throw new Error('bloqueado'); } }]) {
    const g = {};
    startAppCheck({}, fakeSdk(), { siteKey: 'k', hostname: 'localhost', globalObj: g, storage: store });
    assert.equal(g.FIREBASE_APPCHECK_DEBUG_TOKEN, true);
  }
});
