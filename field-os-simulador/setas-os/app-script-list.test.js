// Todo módulo que simulador-app.jsx carga con require('./x.js') debe estar en la
// lista de scripts de la app (firebase/auth-gate.js). En el navegador no hay
// require: un módulo ausente deja su API en null sin error visible
// (perito-advisor.js y flush-model.js faltaron hasta 2026-12-05).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
test('los módulos requeridos por el JSX están en la lista de auth-gate', () => {
  const jsx = fs.readFileSync(path.join(__dirname, 'simulador-app.jsx'), 'utf8');
  const gate = fs.readFileSync(path.join(__dirname, 'firebase/auth-gate.js'), 'utf8');
  const mods = [...new Set([...jsx.matchAll(/require\('\.\/([a-z0-9-]+\.js)'\)/g)].map((m) => m[1]))];
  assert.ok(mods.length > 10);
  assert.deepEqual(mods.filter((m) => !gate.includes(`"../${m}"`)), []);
});
