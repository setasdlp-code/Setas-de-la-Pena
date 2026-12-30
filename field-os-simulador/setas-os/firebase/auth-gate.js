// Puerta de acceso para el shell "Setas OS v5.dc.html".
// Ese archivo usa el runtime .dc (clases + templates), no React puro, así que
// no podemos envolverlo en un <AuthGate> como se hizo en simulador.html.
//
// IMPORTANTE: el runtime .dc clona el <body> original dentro de un contenedor
// #dc-root para hidratarlo — cualquier HTML estático que pongamos como hermano
// de <x-dc> se duplica (una copia oculta original + una copia visible dentro
// de #dc-root), y con IDs duplicados document.getElementById() siempre agarra
// la copia equivocada (la oculta). Por eso el gate se construye 100% por JS y
// se inyecta directo en document.body — nace después de esa clonación, así que
// nunca se duplica.
import { auth } from "./firebase-auth-bootstrap.js";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "../vendor/firebase/firebase-auth.js";

const ERRORES = {
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/invalid-email": "Correo inválido.",
  "auth/user-not-found": "No existe una cuenta con ese correo.",
  "auth/wrong-password": "Contraseña incorrecta.",
  "auth/too-many-requests": "Demasiados intentos. Esperar un momento e intentarlo de nuevo.",
  "auth/network-request-failed": "Sin conexión — revisar la conexión a internet.",
};

export const traducirError = (code) => ERRORES[code] || "No se pudo iniciar sesión. Inténtalo de nuevo.";

const AUTH_STATE_EVENT = "setas-auth-state";
const DATA_READY_EVENT = "setas-data-ready";
const AUTH_RUNTIME_SCRIPTS = [
  "../vendor/react.production.min.js",
  "../vendor/react-dom.production.min.js",
];
const DC_RUNTIME_SCRIPTS = [
  "../qr-mini.js",
  "../bridge-protocol.js",
  "../navigation-state.js",
  "../setas-os-workflow.js",
  "../contamination-workflow.js",
  "../climate-sparkline.js",
  "../support.js",
];
const PROTECTED_APP_SCRIPTS = [
  "../trace-identity.js",
  "../public-trace-dto.js",
  "../recipe-recommender.js",
  // Base científica y modelo agronómico. El análisis lee el catálogo al
  // cargarse, así que el orden entre estos dos importa.
  "../substrate-catalog.js",
  "../substrate-analysis.js",
  "../perito-composition-scenarios.js",
  "../substrate-diagnosis.js",
  // Sin dependencias de carga (2026-12-05): correcciones del Perito y EB por oleadas.
  "../perito-advisor.js",
  "../flush-model.js",
  // Datos y generadores de texto extraídos del JSX; sin dependencias de carga.
  "../species-editorial.js",
  "../iot-firmware.js",
  // Usa window.QRMini al llamar, no al cargar.
  "../thermal-label.js",
  "../scoring.js",
  "../bitacora-model.js",
  // La ficha canónica del lote lee SetasBitacora y SetasOSWorkflow en cada
  // llamada, no al cargar, así que puede ir aquí sin atarse al orden de listas.
  "../bolsa-trace.js",
  "../batch-sheet.js",
  "../task-engine.js",
  "../day-close.js",
  "../sync-queue.js",
  "../sweep-journal.js",
  "../climate-math.js",
  // El puente de telemetría en vivo depende del contrato y del adaptador ESP32
  // en ese orden: cada uno lee el global que publica el anterior.
  "../telemetry-contract.js",
  "../esp32-telemetry-adapter.js",
  "../sensor-health.js",
  "../anomaly-thresholds.js",
  "../live-telemetry-bridge.js",
  "../flush-forecast-engine.js",
  // Copiloto de cultivo y sus 4 motores base. biological-clock.js y
  // harvest-calendar.js requieren flush-forecast-engine.js (ya cargado
  // arriba) en tiempo de carga (harvest-calendar.js incluso lanza si falta).
  // contamination-risk.js referencia contamination-workflow.js, pero ese
  // script vive en DC_RUNTIME_SCRIPTS y carga DESPUÉS de esta lista — por
  // eso contamination-risk.js resuelve ese catálogo de forma perezosa (en
  // cada llamada, no al cargarse) en vez de capturarlo aquí. cultivation-
  // copilot.js depende de los 4 y de task-engine.js (ya cargado arriba), así
  // que va al final del grupo.
  "../biological-clock.js",
  "../contamination-risk.js",
  "../vision-diagnosis.js",
  "../harvest-calendar.js",
  "../copilot-series.js",
  "../cultivation-copilot.js",
  "../sterilization-kinetics.js",
  "../co-cultivation-matrix.js",
  "../post-harvest-engine.js",
  "../perito-workbench-core.js",
  "../historical-calibration.js",
  "../eb-forecast-record.js",
  "../operational-metrics.js",
  "../species-targets.js",
  "../kpi-thresholds.js",
  "../mass-balance.js",
  "../recipe-lifecycle.js",
  // Formulaciones bibliográficas de solo lectura; no se cargan al modelo operativo.
  "../research-recipes.js",
  "../launch-plan.js",
  "../experiment-model.js",
  "../prototype-readiness.js",
  "../production-readiness.js",
  "../inventory-consumption.js",
  "../inventory-ledger.js",
  "../purchases.js",
  "../purchase-email-inbox.js",
  // Sincronización entre dispositivos (ADR-0009). device-sync.js resuelve
  // sync-merge, inventory-entries y sync-queue en cada llamada.
  "../sync-merge.js",
  "../inventory-entries.js",
  "../device-sync.js",
  // Qué se puede borrar al cerrar sesión y cuándo hay que impedirlo.
  "../signout-guard.js",
  // Excepciones de la Banda 1 de Hoy; resuelve flush-forecast-engine y
  // bitacora-model en cada llamada.
  "../today-exceptions.js",
  // Ciclos de sala: modelo y bandas sugeridas desde species.yaml.
  "../room-cycle.js",
  "../room-cycle-targets.js",
  // Estado de nodos ESP32 (solo lectura): consignas, vista de estado y horas fuera de banda.
  "../room-node-setpoints.js",
  "../node-automation.js",
  "../cycle-out-of-band.js",
  "../room-state.js",
  // Fotos de bolsas en IndexedDB (fuera de la cuota de localStorage).
  "../bag-photo-store.js",
  "../provenance.js",
  "../perito-context.js",
  "../recipe-optimizer.js",
  "../perito-scenarios.js",
  // Presentación de Escenarios del generador (duplicados, «No ejecutar»,
  // búsquedas vacías). simulador-app.js lo lee al cargarse.
  "../generator-presentation.js",
  // Vista "Mejor con Bodega" del Formulador; lee SetasPeritoScenarios y
  // SetasEconomy en cada llamada, no al cargar.
  "../formulador-best.js",
  "../formulation-passport.js",
  "../formulation-sensitivity.js",
  "../formulation-margin.js",
  "../formulation-priorities.js",
  "../formulation-history.js",
  // Cuaderno de campo offline. setas-os-workflow.js llega después, en
  // DC_RUNTIME_SCRIPTS, así que field-events-model.js resuelve ese global de
  // forma perezosa en cada llamada en vez de capturarlo al cargarse.
  "../field-event-contracts.js",
  "../field-event-queue.js",
  "../field-events-model.js",
  "../field-event-reconcile.js",
  "../field-event-sync.js",
  "../field-event-account.js",
  "../field-qr-resolve.js",
  "../field-action-sheet.js",
  "../field-qr-events.js",
  "../field-event-callable-transport.js",
  // field-event-mock-transport.js NO se carga aquí a propósito: es un servidor
  // de aceptación falso. Sólo __harness.html lo incluye, con su propia etiqueta.
];
let dataRuntimePromise = null;
let protectedAppScriptsPromise = null;
let authRuntimePromise = null;
let dcRuntimePromise = null;
let authDocumentResourcesObserver = null;
let authGatedResourcesObserver = null;

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    // <script src> resuelve rutas relativas contra la URL del documento, no
    // contra la de este módulo — a diferencia de import(). En GitHub Pages el
    // shell vive bajo /Setas-de-la-Pena/, así que "../recipe-recommender.js"
    // sin este new URL() se escapa fuera de esa carpeta y da 404.
    script.src = new URL(src, import.meta.url).href;
    script.async = false;
    script.dataset.setasAuthScript = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(script);
  });
}

function loadScriptList(scripts) {
  return (async () => {
    for (const src of scripts) await loadClassicScript(src);
  })();
}

function loadAuthRuntime() {
  if (!authRuntimePromise) {
    authRuntimePromise = loadScriptList(AUTH_RUNTIME_SCRIPTS).catch((error) => {
      authRuntimePromise = null;
      throw error;
    });
  }
  return authRuntimePromise;
}

function loadDcRuntime() {
  if (!dcRuntimePromise) {
    dcRuntimePromise = loadScriptList(DC_RUNTIME_SCRIPTS).catch((error) => {
      dcRuntimePromise = null;
      throw error;
    });
  }
  return dcRuntimePromise;
}

function loadProtectedApplicationScripts() {
  if (!protectedAppScriptsPromise) {
    protectedAppScriptsPromise = (async () => {
      for (const src of PROTECTED_APP_SCRIPTS) {
        await loadClassicScript(src);
      }
    })().catch((error) => {
      protectedAppScriptsPromise = null;
      throw error;
    });
  }
  return protectedAppScriptsPromise;
}

function loadDataRuntime() {
  if (!dataRuntimePromise) {
    dataRuntimePromise = (async () => {
      // Firestore se importa primero para que los módulos que lo consumen
      // reciban el mismo singleton de db y no intenten montar el shell con
      // window.SetasDB / window.SetasBitacoraDB todavía ausentes.
      // El gate inicial tiene estilos propios; las hojas del workspace se
      // restauran solo para una sesión válida y antes de montar DCLogic.
      setAuthDocumentResources(true);
      // simulador-app.js usa React al evaluarse, pero el runtime .dc no se
      // monta hasta que datos, motores y el global SimuladorApp estén listos.
      await loadAuthRuntime();
      await import("./firebase-init.js");
      await Promise.all([
        import("./error-monitor.js"),
        import("./db.js"),
        import("./bitacora-sync.js"),
        import("./remote-sync.js"),
        import("./public-trace-sync.js"),
        import("./eventos-cultivo-sync.js"),
        import("./correos-compra-sync.js"),
      ]);
      // Estos motores UMD dependen entre sí y el bundle React los resuelve
      // como globals. Se ejecutan en orden solo tras Auth, antes del bundle.
      await loadProtectedApplicationScripts();
      // El shell React pesa casi 900 KB sin comprimir. x-import conserva el
      // contrato de componente global y lo detecta cuando este módulo termina;
      // así la pantalla de acceso no lo descarga ni lo evalúa prematuramente.
      await import("../simulador-app.js");
      await loadDcRuntime();
      window.dispatchEvent(new CustomEvent(DATA_READY_EVENT));
    })().catch((error) => {
      dataRuntimePromise = null;
      throw error;
    });
  }
  return dataRuntimePromise;
}

function syncAuthDocumentResources(authenticated) {
  document.querySelectorAll("link[data-auth-rel][data-auth-href]").forEach((node) => {
    if (authenticated) {
      if (!node.getAttribute("href")) node.setAttribute("href", node.dataset.authHref);
      if (!node.getAttribute("rel")) node.setAttribute("rel", node.dataset.authRel);
    } else {
      node.removeAttribute("rel");
      node.removeAttribute("href");
    }
  });
}

function setAuthDocumentResources(authenticated) {
  if (authenticated) {
    syncAuthDocumentResources(true);
    if (!authDocumentResourcesObserver) {
      authDocumentResourcesObserver = new MutationObserver(() => syncAuthDocumentResources(true));
      authDocumentResourcesObserver.observe(document.head, { childList: true, subtree: true });
    }
  } else {
    authDocumentResourcesObserver?.disconnect();
    authDocumentResourcesObserver = null;
    syncAuthDocumentResources(false);
  }
}

function syncAuthGatedResources(authenticated) {
  // El runtime .dc conserva una copia fuente oculta y una copia viva dentro de
  // #dc-root. Hidratamos recursos solo en la copia viva para no iniciar
  // iframes ni descargar imágenes ocultas detrás del gate.
  const scope = document.querySelector("#dc-root") || document;
  scope.querySelectorAll("[data-auth-src]").forEach((node) => {
    if (authenticated) {
      const rawSrc = node.dataset.authSrc;
      const resolved = (typeof window !== "undefined" && typeof window.resolveImg === "function")
        ? window.resolveImg(rawSrc)
        : ((rawSrc === "_standalone_imgs/logo-sdlp.png" && typeof window !== "undefined" && window.__resources && window.__resources.imgLogoSdlp) ? window.__resources.imgLogoSdlp : rawSrc);
      if (!node.getAttribute("src") || node.getAttribute("src") !== resolved) {
        node.setAttribute("src", resolved);
      }
    } else {
      node.removeAttribute("src");
    }
  });
}

function setAuthGatedResources(authenticated) {
  if (authenticated) {
    syncAuthGatedResources(true);
    if (!authGatedResourcesObserver) {
      authGatedResourcesObserver = new MutationObserver(() => syncAuthGatedResources(true));
      const target = document.querySelector("#dc-root") || document.body || document.documentElement;
      authGatedResourcesObserver.observe(target, { childList: true, subtree: true });
    }
  } else {
    authGatedResourcesObserver?.disconnect();
    authGatedResourcesObserver = null;
    syncAuthGatedResources(false);
  }
}

function publishAuthState(authenticated) {
  setAuthDocumentResources(authenticated);
  setAuthGatedResources(authenticated);
  window.__setasAuthState = authenticated;
  document.documentElement.dataset.setasAuthState = authenticated ? "authenticated" : "unauthenticated";
  syncAuthGatedResources(authenticated);
  window.dispatchEvent(new CustomEvent(AUTH_STATE_EVENT, { detail: { authenticated } }));
}

export function buildGate() {
  // El HTML inicial entrega el mismo formulario de acceso sin esperar a Firebase.
  // Al llegar el módulo solo se hidrata: no hay reemplazo visual ni IDs duplicados.
  const gate = document.getElementById("setas-auth-gate") || document.createElement("div");
  const prebuilt = gate.dataset.setasAuthPrebuilt === "true";
  gate.id = "setas-auth-gate";
  Object.assign(gate.style, {
    position: "fixed", inset: "0", zIndex: "var(--z-auth-gate, 1100)", display: "flex",
    alignItems: "center", justifyContent: "center",
    padding: "16px", background: "var(--surface-recessed)",
    contain: "strict",
  });

  if (!prebuilt) gate.innerHTML = `
    <form id="setas-auth-form" style="width:min(396px,calc(100vw - 32px));padding:6px;background:color-mix(in srgb, var(--sand-500) 35%, var(--paper-100));border:1px solid var(--text-primary);border-radius:var(--radius-md,3px);box-shadow:var(--shadow-panel-lift,0 18px 50px rgba(26,20,16,.16));font-family:var(--font-sans,Georgia,serif);content-visibility:auto;contain-intrinsic-size:396px 420px;">
      <div style="display:flex;flex-direction:column;gap:12px;padding:26px 24px 24px;background:var(--surface-page);border:1px solid var(--border-hairline);">
        <div style="display:flex;align-items:center;gap:9px;font-family:var(--font-mono,monospace);font-size:10.5px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:var(--brand-accent-text);"><span aria-hidden="true" style="width:22px;height:2px;background:currentColor;"></span>Setas OS · Operación Tenjo</div>
        <h1 style="margin:2px 0 0;font-family:var(--font-display,Georgia,serif);font-size:30px;line-height:1.05;font-weight:700;color:var(--text-primary);">Setas de la Peña</h1>
        <p style="margin:0 0 4px;font-size:13px;line-height:1.5;color:var(--text-metadata);">Acceso reservado al equipo de cultivo, trazabilidad y formulación.</p>
        <div id="setas-auth-status" role="status" aria-live="polite" style="font-family:var(--font-mono,monospace);font-size:11px;color:var(--text-metadata);">Conectando…</div>
        <label for="setas-auth-email" style="display:none;font-size:12px;font-weight:700;color:var(--text-primary);">Correo</label>
        <input id="setas-auth-email" name="email" type="email" required autocomplete="email" spellcheck="false" placeholder="correo@ejemplo.com" style="min-height:46px;padding:10px 12px;border:1px solid var(--border-hairline);border-radius:var(--radius-sm,2px);background:var(--surface-page);color:var(--text-primary);font:inherit;display:none;">
        <label for="setas-auth-password" style="display:none;font-size:12px;font-weight:700;color:var(--text-primary);">Contraseña</label>
        <input id="setas-auth-password" name="password" type="password" required autocomplete="current-password" placeholder="Contraseña" style="min-height:46px;padding:10px 12px;border:1px solid var(--border-hairline);border-radius:var(--radius-sm,2px);background:var(--surface-page);color:var(--text-primary);font:inherit;display:none;">
        <div id="setas-auth-err" role="alert" aria-live="assertive" style="min-height:18px;color:var(--status-error);font-size:12px;font-family:var(--font-mono,monospace);"></div>
        <button id="setas-auth-submit" type="submit" style="min-height:46px;padding:11px 14px;background:var(--text-primary);color:var(--surface-page);border:1px solid var(--text-primary);border-radius:var(--radius-sm,2px);font-weight:700;letter-spacing:.04em;cursor:pointer;display:none;">Ingresar al sistema</button>
      </div>
    </form>
  `;

  const signoutBtn = document.createElement("button");
  signoutBtn.id = "setas-auth-signout";
  signoutBtn.textContent = "Cerrar sesión";
  Object.assign(signoutBtn.style, {
    position: "fixed", top: "10px", right: "10px", zIndex: "var(--z-fab, 65)",
    minHeight: "44px", padding: "8px 12px", background: "var(--surface-page)", border: "1px solid var(--border-hairline)",
    borderRadius: "var(--radius-sm,2px)", fontFamily: "var(--font-mono,monospace)", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: "700",
    color: "var(--text-metadata)", cursor: "pointer", display: "none",
  });

  if (!gate.isConnected) document.body.appendChild(gate);
  document.body.appendChild(signoutBtn);

  return {
    gate,
    signoutBtn,
    status: gate.querySelector("#setas-auth-status"),
    emailLabel: gate.querySelector('label[for="setas-auth-email"]'),
    passwordLabel: gate.querySelector('label[for="setas-auth-password"]'),
    email: gate.querySelector("#setas-auth-email"),
    password: gate.querySelector("#setas-auth-password"),
    err: gate.querySelector("#setas-auth-err"),
    submit: gate.querySelector("#setas-auth-submit"),
    form: gate.querySelector("#setas-auth-form"),
  };
}

// Entradas pendientes de la cola de eventos de campo de la cuenta actual.
async function pendingFieldEntries() {
  const queue = window.SetasFieldEventQueue;
  const uid = auth.currentUser?.uid;
  if (!queue?.initializeQueue || !queue?.recoverEventsByAccount || !uid) return [];
  const db = await queue.initializeQueue();
  try {
    return (await queue.recoverEventsByAccount(db, uid)).map(r => r.queueEntry || {});
  } finally {
    try { db.close(); } catch (e) { /* ya cerrada */ }
  }
}

// Cerrar sesión (signout-guard.js): no se permite con trabajo sin sincronizar,
// y sin él se borran las copias locales de Firestore y su caché para que la
// siguiente cuenta no herede los datos ni la cola de esta. Lo que solo existe
// en el dispositivo (recetas, tareas, experimentos, fotos) se conserva.
async function cerrarSesion() {
  const guard = window.SetasSignoutGuard;
  if (!guard) {
    // El runtime de datos no cargó: no hay forma de saber qué está pendiente,
    // así que se cierra la sesión sin borrar nada.
    await signOut(auth);
    return true;
  }
  let fieldEntries;
  try {
    fieldEntries = await pendingFieldEntries();
  } catch (e) {
    // Sin poder leer la cola de campo no se sabe si hay envíos pendientes.
    fieldEntries = [{ status: "unknown" }];
  }
  const counts = guard.pendingWork({ storage: window.localStorage, fieldEntries });
  if (counts.total) {
    window.alert(guard.describeBlocked(counts));
    return false;
  }
  const { db } = await import("./firebase-init.js");
  await signOut(auth);
  try {
    const { terminate, clearIndexedDbPersistence } = await import("../vendor/firebase/firebase-firestore.js");
    await terminate(db);
    await clearIndexedDbPersistence(db);
  } catch (e) {
    console.warn("[auth-gate] No se pudo borrar la caché local de Firestore:", e);
  }
  try {
    guard.clearSyncedLocal(window.localStorage, guard.syncedLocalKeys(window.SetasDeviceSync));
  } catch (e) {
    console.warn("[auth-gate] No se pudieron borrar las copias locales:", e);
  }
  // Firestore quedó terminado: se recarga para empezar limpio.
  window.location.reload();
  return true;
}

function init() {
  const el = buildGate();
  let busy = false;
  let authRevision = 0;

  onAuthStateChanged(auth, async (user) => {
    const revision = ++authRevision;
    if (user) {
      // No exponer el shell operativo hasta que la capa de datos esté lista.
      // El gate se mantiene visible como estado de preparación, no como un
      // overlay que permite interactuar con datos parcialmente inicializados.
      el.gate.style.display = "flex";
      el.gate.setAttribute("aria-busy", "true");
      el.signoutBtn.style.display = "none";
      el.err.textContent = "";
      el.status.style.display = "block";
      el.status.textContent = "Preparando datos protegidos…";
      el.emailLabel.style.display = "none";
      el.passwordLabel.style.display = "none";
      el.email.style.display = "none";
      el.password.style.display = "none";
      el.submit.style.display = "none";
      try {
        await loadDataRuntime();
        if (revision !== authRevision || !auth.currentUser) return;
        publishAuthState(true);
        el.gate.removeAttribute("aria-busy");
        el.gate.style.display = "none";
        el.signoutBtn.style.display = "block";
        el.signoutBtn.title = user.email || "";
      } catch (error) {
        if (revision !== authRevision || !auth.currentUser) return;
        publishAuthState(false);
        el.gate.style.display = "flex";
        el.status.textContent = "No se pudieron preparar los datos.";
        el.err.textContent = "Recargar la página antes de continuar.";
      }
    } else {
      publishAuthState(false);
      el.gate.removeAttribute("aria-busy");
      el.gate.style.display = "flex";
      el.signoutBtn.style.display = "none";
      el.status.style.display = "none";
      el.email.style.display = "block";
      el.emailLabel.style.display = "block";
      el.password.style.display = "block";
      el.passwordLabel.style.display = "block";
      el.submit.style.display = "block";
    }
  });

  el.form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    el.err.textContent = "";
    el.submit.textContent = "Ingresando…";
    el.submit.disabled = true;
    try {
      await signInWithEmailAndPassword(auth, el.email.value.trim(), el.password.value);
      // onAuthStateChanged se encarga de ocultar el gate al confirmar la sesión.
    } catch (ex) {
      el.err.textContent = traducirError(ex.code);
    }
    el.submit.textContent = "Ingresar";
    el.submit.disabled = false;
    busy = false;
  });

  el.signoutBtn.addEventListener("click", () => cerrarSesion());

  // Expuesto para que el menú de operador del shell (Setas OS v5.dc.html,
  // fuera de este módulo) pueda cerrar sesión sin duplicar el botón flotante.
  window.__setasSignOut = () => cerrarSesion();
}

if (document.body) init();
else document.addEventListener("DOMContentLoaded", init, { once: true });
