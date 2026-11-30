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
// - Si antes de cargar la app ya hay un token de depuración en texto
//   (`self.FIREBASE_APPCHECK_DEBUG_TOKEN = '<token>'`), se conserva: es el
//   token registrado que inyectan los E2E del CI (`e2e/app-check-debug.cjs`).
//   Con `true` el SDK inventaría uno nuevo, sin registrar, en cada corrida.
//   Fuera de localhost se borra: producción nunca usa modo depuración.

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

export function isLocalHost(hostname) {
  return LOCAL_HOSTS.has(String(hostname || '')) || String(hostname || '').endsWith('.localhost');
}

/**
 * Inicia App Check. Devuelve la instancia, o null si no hay site key.
 * @param {object} app Firebase App
 * @param {object} sdk Módulo vendor/firebase/firebase-app-check.js
 * @param {object} opts
 * @param {string} opts.siteKey Site key de reCAPTCHA Enterprise
 * @param {string} [opts.hostname] location.hostname
 * @param {object} [opts.globalObj] objeto global donde el SDK busca el modo depuración
 */
export function startAppCheck(app, sdk, { siteKey, hostname, globalObj } = {}) {
  if (!siteKey) {
    console.warn('[Setas App Check] Falta appCheckSiteKey en firebase-config.js: la IA (Gemini) será rechazada.');
    return null;
  }
  if (globalObj) {
    const preset = globalObj.FIREBASE_APPCHECK_DEBUG_TOKEN;
    if (!isLocalHost(hostname)) {
      delete globalObj.FIREBASE_APPCHECK_DEBUG_TOKEN;
    } else if (!(typeof preset === 'string' && preset.trim())) {
      // true → el SDK genera un token de depuración y lo muestra en la consola.
      globalObj.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    }
  }
  return sdk.initializeAppCheck(app, {
    provider: new sdk.ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
