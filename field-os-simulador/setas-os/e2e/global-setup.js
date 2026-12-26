'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('@playwright/test');
const { launchOptions } = require('../chromium-path.cjs');
const { savePersistedAuthState } = require('./auth-storage.cjs');
const { requiresAuth } = require('./auth-policy.cjs');

// Inicia sesión una sola vez contra el Firebase real del proyecto (sdlp-os)
// con una cuenta de prueba, y guarda la sesión resultante para que todos los
// specs la reutilicen sin volver a pasar por #setas-auth-gate.
//
// Requiere E2E_TEST_EMAIL / E2E_TEST_PASSWORD en el entorno (ver env.example).
// No se toca auth-gate.js ni ninguna lógica de Firebase — esto solo automatiza
// lo que un operador haría a mano en el formulario del gate.
// Diagnóstico del login sin filtrar secretos: solo códigos de error de Firebase
// (auth/…, appCheck/…), respuestas HTTP ≥400 de servicios de Google sin query
// string (la API key va en la query) y el mensaje que la propia app muestra en
// #setas-auth-err. Nunca el texto crudo de la consola: App Check en modo
// depuración imprime ahí el token.
const FIREBASE_CODE = /\b(?:auth|appCheck|app-check|firestore)\/[a-z0-9-]+/gi;
function collectAuthSignals(page, signals) {
  if (!page || typeof page.on !== 'function') return;
  const codes = (text) => { for (const c of String(text || '').match(FIREBASE_CODE) || []) signals.add(c); };
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') codes(m.text()); });
  page.on('pageerror', (e) => codes(e && e.message));
  page.on('response', (res) => {
    try {
      const u = new URL(res.url());
      if (res.status() >= 400 && /(^|\.)(googleapis\.com|firebaseapp\.com|google\.com)$/.test(u.hostname)) {
        signals.add(`${res.status()} ${u.hostname}${u.pathname}`.slice(0, 160));
      }
    } catch {}
  });
}
async function describeAuthFailure(page, signals) {
  let shown = '';
  try {
    const loc = page && page.locator('#setas-auth-err');
    if (loc && typeof loc.textContent === 'function') shown = ((await loc.textContent({ timeout: 1000 })) || '').trim().slice(0, 200);
  } catch {}
  const parts = [];
  if (shown) parts.push(`mensaje del acceso: "${shown}"`);
  if (signals.size) parts.push(`señales: ${[...signals].slice(0, 8).join(' | ')}`);
  return parts.length ? ` Diagnóstico — ${parts.join('; ')}.` : '';
}

module.exports = async (config) => {
  delete process.env.E2E_AUTH_UNAVAILABLE;
  const email = process.env.E2E_TEST_EMAIL;
  const password = process.env.E2E_TEST_PASSWORD;
  const { baseURL, storageState } = config.projects[0].use;

  if (storageState) {
    const authDir = path.dirname(storageState);
    if (!fs.existsSync(authDir)) {
      fs.mkdirSync(authDir, { recursive: true });
    }
    // Nunca reutilizar una sesión anterior si falta o falla la autenticación.
    fs.rmSync(storageState, { force: true });
  }

  if (!email || !password) {
    if (requiresAuth()) {
      throw new Error('La validación de release requiere E2E_TEST_EMAIL y E2E_TEST_PASSWORD. Configura ambos secrets; no se ejecutaron las pruebas autenticadas.');
    }
    process.env.E2E_AUTH_UNAVAILABLE = 'true';
    if (storageState && !fs.existsSync(storageState)) {
      fs.writeFileSync(storageState, JSON.stringify({ cookies: [], origins: [] }));
    }
    console.warn(
      'Faltan E2E_TEST_EMAIL / E2E_TEST_PASSWORD en el entorno. ' +
      'Se omitirán las pruebas que requieren sesión real de Firebase.'
    );
    return;
  }
  let browser;
  let page;
  const signals = new Set();
  let stage = 'abrir navegador';
  try {
    browser = await chromium.launch(launchOptions());
    page = await browser.newPage();
    collectAuthSignals(page, signals);
    // Token de depuración de App Check registrado en Firebase para CI. Va a
    // localStorage antes de cargar la app; storageState lo guarda y así llega a
    // todos los specs. Sin él, el SDK genera un token nuevo no registrado y el
    // login puede quedar colgado si App Check está exigido.
    const appCheckDebugToken = process.env.E2E_APPCHECK_DEBUG_TOKEN;
    if (appCheckDebugToken) {
      await page.addInitScript(([key, token]) => { try { localStorage.setItem(key, token); } catch {} }, ['sdp_appcheck_debug_token', appCheckDebugToken]);
    }

    stage = 'cargar acceso';
    await page.goto(`${baseURL}/Setas%20OS%20v5.dc.html`);
    await page.locator('#setas-auth-email').waitFor({ state: 'visible', timeout: 10_000 });
    await page.locator('#setas-auth-email').fill(email);
    await page.locator('#setas-auth-password').fill(password);
    stage = 'enviar acceso';
    await page.locator('#setas-auth-submit').click();
    stage = 'esperar sesión y runtime';

    // El gate se oculta (display:none) cuando onAuthStateChanged confirma la sesión.
    await page.locator('#setas-auth-gate').waitFor({ state: 'hidden', timeout: 15_000 });

    // Wait for the persisted Auth record instead of a fixed delay. A visible
    // app only proves the in-memory session; workers need the IndexedDB copy.
    stage = 'persistir sesión en IndexedDB';
    await savePersistedAuthState(page, storageState);
  } catch (error) {
    if (storageState) fs.rmSync(storageState, { force: true });
    // El error de Playwright puede incluir el contenido de campos de login.
    // Only the known stage and error class: raw errors may contain credentials.
    const errorType = error?.name === 'TimeoutError' ? 'TimeoutError' : 'Error';
    const diagnosis = await describeAuthFailure(page, signals);
    throw new Error(`No se pudo completar Firebase Auth durante globalSetup: ${stage} (${errorType}).${diagnosis} Las pruebas autenticadas no se ejecutaron; la validación ha fallado.`);
  } finally {
    if (browser) await browser.close();
  }
};
