'use strict';
// La IA de Setas OS solo funciona si initSetasAI recibe el SDK de Firebase AI.
// Antes lo buscaba en window.SetasFirebase.ai, donde firebase-init.js guardaba
// el propio objeto SetasAI (no el SDK): el modelo quedaba siempre en null y las
// tres funciones de IA respondían "El servicio de IA no está disponible".
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { initSetasAI } = require('./firebase/ai-logic.js');

function fakeSdk(responseText) {
  const calls = { getAI: [], getGenerativeModel: [], generateContent: [] };
  class GoogleAIBackend {}
  return {
    calls,
    GoogleAIBackend,
    getAI(app, opts) { calls.getAI.push({ app, opts }); return { service: true }; },
    getGenerativeModel(service, opts) {
      calls.getGenerativeModel.push({ service, opts });
      return {
        async generateContent(input) {
          calls.generateContent.push(input);
          return { response: { text: () => responseText } };
        },
      };
    },
  };
}

test('initSetasAI usa el SDK recibido para crear el modelo Gemini', async () => {
  const sdk = fakeSdk(JSON.stringify({ diagnostico_agronomico: 'ok', meta_cn_sugerida: 30, confianza: 'media' }));
  const app = { name: 'app' };
  const ai = initSetasAI(app, sdk);

  assert.equal(sdk.calls.getAI.length, 1);
  assert.equal(sdk.calls.getAI[0].app, app);
  assert.ok(sdk.calls.getAI[0].opts.backend instanceof sdk.GoogleAIBackend);
  assert.equal(sdk.calls.getGenerativeModel[0].opts.model, 'gemini-2.5-flash');

  const res = await ai.suggestFormulationAdjustments({ analysis: { cn: 26, n: 1.73 } });
  assert.equal(res.meta_cn_sugerida, 30);
  assert.match(sdk.calls.generateContent[0], /Nitrógeno N%: 1\.73%/);
});

test('sin SDK, la IA informa que no está disponible (no inventa respuesta)', async () => {
  const ai = initSetasAI({ name: 'app' });
  await assert.rejects(() => ai.suggestFormulationAdjustments({}), /no está disponible/);
});

test('firebase-init.js carga el SDK de Firebase AI y se lo pasa a initSetasAI', () => {
  const src = fs.readFileSync(path.join(__dirname, 'firebase', 'firebase-init.js'), 'utf8');
  assert.match(src, /import \* as firebaseAI from "\.\.\/vendor\/firebase\/firebase-ai\.js"/);
  assert.match(src, /initSetasAI\(app, firebaseAI\)/);
  assert.ok(fs.existsSync(path.join(__dirname, 'vendor', 'firebase', 'firebase-ai.js')));
});

test('el SDK vendorizado importa firebase-app local, no desde gstatic', () => {
  const src = fs.readFileSync(path.join(__dirname, 'vendor', 'firebase', 'firebase-ai.js'), 'utf8');
  assert.ok(!src.includes('gstatic.com'), 'firebase-ai.js no debe cargar código desde la red');
  assert.match(src, /from"\.\/firebase-app\.js"/);
});

test('formulación no inventa confianza ni admite diagnósticos vacíos',async()=>{
  const run=data=>initSetasAI({},fakeSdk(JSON.stringify(data))).suggestFormulationAdjustments({});
  for(const confianza of [undefined,false,'segura',{}]){
    assert.equal((await run({diagnostico_agronomico:'texto',confianza})).confianza,null);
  }
  assert.equal((await run({diagnostico_agronomico:'texto',confianza:' Baja '})).confianza,'baja');
  await assert.rejects(run({diagnostico_agronomico:'  '}),/diagnóstico válido/);
});
