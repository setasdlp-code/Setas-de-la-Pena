'use strict';
// Resolución del ejecutable de Chromium para los verificadores de la raíz.
// Se ejecuta con: node --test scripts/quality/chromium-path.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const MODULE = require.resolve('./chromium-path.cjs');
// El módulo lee process.env en cada llamada, pero se recarga por prueba para no
// arrastrar estado si eso cambiara.
const load = () => { delete require.cache[MODULE]; return require(MODULE); };

const withEnv = (vars, fn) => {
  const previous = {};
  for (const [k, v] of Object.entries(vars)) {
    previous[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try { return fn(); } finally {
    for (const [k, v] of Object.entries(previous)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
};

const CLEAN = { SETAS_CHROMIUM_EXECUTABLE: undefined, CHROMIUM_EXECUTABLE_PATH: undefined };

test('SETAS_CHROMIUM_EXECUTABLE manda sobre todo lo demás', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'setas-chromium-')), 'chrome');
  fs.writeFileSync(file, '');
  withEnv({ ...CLEAN, SETAS_CHROMIUM_EXECUTABLE: file, CHROMIUM_EXECUTABLE_PATH: '/otro/que/existe/no' }, () => {
    assert.equal(load().chromiumExecutablePath(), file);
  });
});

test('CHROMIUM_EXECUTABLE_PATH se sigue respetando', () => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'setas-chromium-')), 'chrome');
  fs.writeFileSync(file, '');
  withEnv({ ...CLEAN, CHROMIUM_EXECUTABLE_PATH: file }, () => {
    assert.equal(load().chromiumExecutablePath(), file);
  });
});

test('una variable que apunta a nada falla nombrando la ruta, no con «npx playwright install»', () => {
  withEnv({ ...CLEAN, SETAS_CHROMIUM_EXECUTABLE: '/no/existe/chrome' }, () => {
    assert.throws(() => load().chromiumExecutablePath(), /SETAS_CHROMIUM_EXECUTABLE.*\/no\/existe\/chrome/);
  });
});

test('sin variables resuelve un ejecutable que existe, o deja que lo resuelva Playwright', () => {
  withEnv(CLEAN, () => {
    const resolved = load().chromiumExecutablePath();
    // En este contenedor hay navegador preinstalado; en una máquina sin él la
    // respuesta correcta es undefined, no una ruta inventada.
    if (resolved !== undefined) assert.ok(fs.existsSync(resolved), `ruta inexistente: ${resolved}`);
  });
});

test('launchOptions trae --no-sandbox una sola vez y conserva los args del llamador', () => {
  withEnv(CLEAN, () => {
    const opts = load().launchOptions({ args: ['--no-sandbox', '--disable-gpu'] });
    assert.deepEqual(opts.args.filter((a) => a === '--no-sandbox').length, 1);
    assert.ok(opts.args.includes('--disable-gpu'));
    assert.equal(opts.headless, true);
  });
});

test('launchOptions deja sobreescribir headless y cualquier otra opción', () => {
  withEnv(CLEAN, () => {
    assert.equal(load().launchOptions({ headless: false }).headless, false);
  });
});

test('ninguna prueba de navegador de Setas OS fija la ruta de Chromium por su cuenta', () => {
  // Mismo motivo que abajo, en los 58 archivos de e2e/ y *.test.js de setas-os:
  // cada uno llevaba `process.env.SETAS_CHROMIUM_EXECUTABLE || undefined`, así
  // que sin esa variable las 19 compuertas y las 56 pruebas de navegador
  // fallaban por entorno.
  const base = path.join(__dirname, '..', '..', 'field-os-simulador', 'setas-os');
  if (!fs.existsSync(base)) return; // checkout parcial: nada que comprobar
  const offenders = [];
  const dirs = [base, path.join(base, 'e2e')];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!/\.(cjs|js)$/.test(name) || name === 'chromium-path.cjs') continue;
      const file = path.join(dir, name);
      if (!fs.statSync(file).isFile()) continue;
      const body = fs.readFileSync(file, 'utf8');
      if (!/chromium\.launch|launchOptions:/.test(body)) continue;
      if (/SETAS_CHROMIUM_EXECUTABLE/.test(body)) offenders.push(path.relative(base, file));
    }
  }
  assert.deepEqual(offenders, [], `leen la variable en vez de usar el resolutor: ${offenders.join(', ')}`);
});

test('ningún verificador de la raíz fija la ruta de Chromium por su cuenta', () => {
  // La regresión que esto evita: cada script resolvía el ejecutable a su manera
  // —dos variables distintas, dos con /usr/bin/chromium fijo— y fallaban en los
  // contenedores donde el navegador vive bajo /opt/pw-browsers.
  const dir = __dirname;
  const offenders = [];
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.cjs') && f !== 'chromium-path.cjs' && !f.endsWith('.test.cjs'))) {
    const body = fs.readFileSync(path.join(dir, name), 'utf8');
    if (!body.includes('chromium.launch')) continue;
    if (/executablePath/.test(body) || /\/usr\/bin\/chromium/.test(body)) offenders.push(name);
  }
  assert.deepEqual(offenders, [], `resuelven la ruta por su cuenta: ${offenders.join(', ')}`);
});
