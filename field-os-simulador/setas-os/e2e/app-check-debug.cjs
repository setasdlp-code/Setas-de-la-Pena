'use strict';

// Token de depuración de App Check para los E2E.
//
// Los E2E corren en http://127.0.0.1, donde firebase/app-check.js activa el
// modo depuración. Sin un token registrado el SDK inventa uno en cada corrida;
// Firebase lo rechaza y, si App Check se exige para Auth o Firestore, el login
// del globalSetup no termina. Con APP_CHECK_DEBUG_TOKEN (un token registrado en
// Firebase Console → App Check → Apps → Administrar tokens de depuración, y
// guardado como secret del repositorio) se fija antes de cargar la app.
//
// El token es una credencial: nunca se imprime ni entra en mensajes de error.

function appCheckDebugToken(env = process.env) {
  const token = typeof env.APP_CHECK_DEBUG_TOKEN === 'string' ? env.APP_CHECK_DEBUG_TOKEN.trim() : '';
  return token || null;
}

// target: page o browserContext de Playwright (ambos tienen addInitScript).
async function applyAppCheckDebugToken(target, env = process.env) {
  const token = appCheckDebugToken(env);
  if (!token) return false;
  await target.addInitScript((value, globalObj = self) => {
    globalObj.FIREBASE_APPCHECK_DEBUG_TOKEN = value;
  }, token);
  return true;
}

module.exports = { appCheckDebugToken, applyAppCheckDebugToken };
