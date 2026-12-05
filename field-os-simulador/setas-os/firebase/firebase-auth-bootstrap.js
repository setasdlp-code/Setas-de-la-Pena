// Bootstrap mínimo para la pantalla de acceso de Setas OS.
//
// Mantiene Firebase Auth disponible antes de iniciar servicios de datos
// pesados. Firestore, IA, telemetría y respaldos se inicializan solamente
// después de que auth-gate.js confirma una sesión válida.
import { initializeApp } from "../vendor/firebase/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "../vendor/firebase/firebase-auth.js";
import * as firebaseAppCheck from "../vendor/firebase/firebase-app-check.js";
import { startAppCheck } from "./app-check.js";
import { appCheckSiteKey, firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
// App Check antes de Auth: con App Check exigido en Authentication, un login
// sin token recibe 401 en accounts:signInWithPassword. Antes se iniciaba en
// firebase-init.js, que solo carga después de confirmar la sesión, así que el
// propio login nunca llevaba token.
const appCheck = startAppCheck(app, firebaseAppCheck, {
  siteKey: appCheckSiteKey,
  hostname: location.hostname,
  globalObj: self,
  storage: (() => { try { return localStorage; } catch { return null; } })(),
});
const auth = getAuth(app);

// Token de App Check para llamadas sin SDK (el callable acceptFieldEvent va
// por fetch, ver field-event-callable-transport.js). Sin App Check → null.
const getAppCheckToken = async () => {
  if (!appCheck) return null;
  const result = await firebaseAppCheck.getToken(appCheck, false);
  return result && result.token ? result.token : null;
};

window.SetasFirebase = {
  ...(window.SetasFirebase || {}),
  app,
  auth,
  appCheck,
  getAppCheckToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
};
window.dispatchEvent(new CustomEvent("setas-firebase-auth-ready"));

export {
  app,
  appCheck,
  auth,
  getAppCheckToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
};
