// Servicios de datos de Firebase para Setas OS.
//
// Auth carga primero firebase-auth-bootstrap.js para pintar el acceso sin
// descargar Firestore. auth-gate.js importa este módulo solo después de
// confirmar una sesión, y luego publica los servicios de datos en
// window.SetasFirebase para el shell clásico.
import {
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager,
} from "../vendor/firebase/firebase-firestore.js";
import {
  app,
  auth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "./firebase-auth-bootstrap.js";
import { initSetasAI } from "./ai-logic.js";
import * as firebaseAI from "../vendor/firebase/firebase-ai.js";
import * as firebaseAppCheck from "../vendor/firebase/firebase-app-check.js";
import { startAppCheck } from "./app-check.js";
import { appCheckSiteKey } from "./firebase-config.js";
import { pushClimateReading, subscribeToLiveClimate } from "./telemetria-sync.js";

// Caché local persistente (IndexedDB): las escrituras hechas sin señal quedan
// encoladas y se sincronizan solas al reconectar — es el punto que resuelve
// "cada dispositivo puede tener una versión distinta de la verdad" (hallazgo
// P0 de la auditoría UX).
//
// Gestor de una sola pestaña, no multipestaña. Con persistentMultipleTabManager
// el SDK 12.17 se cae con "INTERNAL ASSERTION FAILED: Unexpected state (ID:
// b815)" cuando hay varias pestañas abiertas: al sincronizar las consultas de
// otra pestaña lee del caché un target que ya no existe y lo pasa nulo a
// allocateTarget, y el cliente de Firestore queda inutilizable. Con una sola
// pestaña ese camino no existe. Una segunda pestaña no obtiene el caché de
// IndexedDB y el SDK la pasa solo a caché en memoria: funciona igual con
// señal, pero lo que escriba sin señal se pierde si se cierra antes de
// reconectar. En los teléfonos de la finca la aplicación vive en una sola
// pestaña.
const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentSingleTabManager(),
  }),
});

// App Check antes de la IA: el proyecto lo exige en Firebase AI Logic.
startAppCheck(app, firebaseAppCheck, {
  siteKey: appCheckSiteKey,
  hostname: location.hostname,
  globalObj: self,
  storage: (() => { try { return localStorage; } catch { return null; } })(),
});

// Gemini vía Firebase AI Logic. Requiere tener AI Logic (Gemini Developer API)
// activado en la consola de Firebase del proyecto.
const ai = initSetasAI(app, firebaseAI);

Object.assign(window.SetasFirebase, {
  app,
  db,
  auth,
  ai,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  pushClimateReading: (reading) => pushClimateReading(db, reading),
  subscribeToLiveClimate: (cb) => subscribeToLiveClimate(db, cb)
});
window.dispatchEvent(new CustomEvent("setas-firebase-ready"));
window.dispatchEvent(new CustomEvent("setas-firebase-data-ready"));

export { app, db, auth, ai, pushClimateReading, subscribeToLiveClimate };
