'use strict';
// El modal "Sugerir ajustes con IA" arma el objeto `analysis` que recibe la IA.
// Cada campo debe leer una propiedad que analyze() realmente devuelve; si no,
// llega undefined y buildFormulationPrompt omite esa línea en silencio
// (antes se enviaba an.n / an.be y la IA nunca veía el N% ni la EB).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { extractConsts } = require('./test-support/jsx-extract.js');

const SRC = fs.readFileSync(path.join(__dirname, 'simulador-app.jsx'), 'utf8');

function analysisPayloadSource() {
  const call = SRC.indexOf('window.SetasAI.suggestFormulationAdjustments({');
  assert.ok(call > 0, 'no se encontró la llamada a suggestFormulationAdjustments');
  const m = /analysis:\s*\{([^}]*)\}/.exec(SRC.slice(call));
  assert.ok(m, 'no se encontró el objeto analysis en la llamada');
  return m[1];
}

test('el payload de formulación lee solo propiedades que analyze() devuelve', () => {
  const J = extractConsts(['SPP', 'INGS', 'EB_PENALTY_BALANCE_BAND', 'analyze']);
  const an = J.analyze([{ id: 'paja_trigo', p: 80 }, { id: 'salvado_trigo', p: 20 }], 'p_ostreatus_gris', J.INGS, J.SPP);
  const used = [...analysisPayloadSource().matchAll(/\ban\?\.(\w+)/g)].map((x) => x[1]);
  assert.ok(used.length > 0);
  for (const prop of used) {
    assert.ok(an[prop] !== undefined, `analysis usa an?.${prop}, que analyze() no devuelve`);
  }
});

test('el payload de formulación incluye N% y EB', () => {
  const src = analysisPayloadSource();
  assert.match(src, /\bn:\s*an\?\.avgN\b/);
  assert.match(src, /\bbe:\s*blendedEB\s*\|\|\s*an\?\.eb\b/);
});
