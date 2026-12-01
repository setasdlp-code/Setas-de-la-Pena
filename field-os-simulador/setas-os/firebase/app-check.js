// App Check para la versión web de Setas OS.
//
// El proyecto sdlp-os exige App Check en Firebase AI Logic: sin un token
// válido, Gemini responde 401 "Firebase App Check token is invalid". El token
// prueba que la petición sale de esta app y no de alguien que copió la config
// (que es pública por diseño).
//
// - En producción usa reCAPTCHA Enterprise con la site key de firebase-config.js.
// - En localhost activa el modo depuración: el SDK imprime un token en la
//   consola del navegador, que hay que registrar una vez en Firebase Console →
//   App Check → Apps → (app web) → Administrar tokens de depuración.
// - En localhost, si localStorage trae un token ya registrado
//   (DEBUG_TOKEN_KEY), se usa ese en vez de generar uno nuevo. Así la CI
//   (Playwright sobre 127.0.0.1) usa siempre el mismo token registrado: con
//   `true` el SDK inventa uno distinto en cada corrida, App Check lo rechaza y
//   el inicio de sesión de la cuenta de prueba no se completa. Fuera de
//   localhost este valor se ignora.

export const DEBUG_TOKEN_KEY = 'sdp_appcheck_debug_token';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isLocalHost(hostname) {
  return LOCAL_HOSTS.has(String(hostname || '')) || String(hostname || '').endsWith('.localhost');
}

function storedDebugToken(storage) {
  try {
    const token = storage && typeof storage.getItem === 'function' ? storage.getItem(DEBUG_TOKEN_KEY) : null;
    return typeof token === 'string' && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Inicia App Check. Devuelve la instancia, o null si no hay site key.
 * @param {object} app Firebase App
 * @param {object} sdk Módulo vendor/firebase/firebase-app-check.js
 * @param {object} opts
 * @param {string} opts.siteKey Site key de reCAPTCHA Enterprise
 * @param {string} [opts.hostname] location.hostname
 * @param {object} [opts.globalObj] objeto global donde el SDK busca el modo depuración
 * @param {Storage} [opts.storage] localStorage; solo se lee en localhost
 */
export function startAppCheck(app, sdk, { siteKey, hostname, globalObj, storage } = {}) {
  if (!siteKey) {
    console.warn('[Setas App Check] Falta appCheckSiteKey en firebase-config.js: la IA (Gemini) será rechazada.');
    return null;
  }
  if (isLocalHost(hostname) && globalObj) {
    // Token registrado (CI) o true → el SDK genera uno y lo muestra en la consola.
    globalObj.FIREBASE_APPCHECK_DEBUG_TOKEN = storedDebugToken(storage) || true;
  }
  return sdk.initializeAppCheck(app, {
    provider: new sdk.ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
