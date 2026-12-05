'use strict';

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const { createAcceptFieldEvent } = require('./accept-field-event.js');
const { mapWorkflowRole } = require('./shared/field-event-contracts.js');

initializeApp();
const db = getFirestore();

/**
 * El rol de flujo de trabajo sale de `usuarios/{uid}.rol` a través de la tabla
 * compartida, la misma que usa el cliente para decidir qué acciones ofrece.
 */
const resolveRole = async (uid) => {
  const snap = await db.collection('usuarios').doc(uid).get();
  return mapWorkflowRole(snap.exists ? snap.data().rol : null);
};

const acceptFieldEvent = createAcceptFieldEvent({ db, resolveRole });

// Los códigos del contrato compartido viajan como `details.code` para que el
// cliente decida reintentar o no sin tener que interpretar el mensaje.
const TERMINAL = 'failed-precondition';
const HTTPS_STATUS = Object.freeze(Object.assign(Object.create(null), {
  unauthenticated: 'unauthenticated',
  batch_not_found: 'not-found',
  invalid_envelope: 'invalid-argument',
  unauthorized_action: 'permission-denied',
  unknown_role: 'permission-denied',
}));

// enforceAppCheck: sin token de App Check válido la llamada se rechaza con 401
// antes de llegar al handler. El cliente lo envía en X-Firebase-AppCheck
// (field-event-callable-transport.js); el 401 es reintentable allí, así que un
// cliente aún sin token no pierde eventos, solo los deja en cola.
exports.acceptFieldEvent = onCall({ enforceAppCheck: true }, async (request) => {
  try {
    return await acceptFieldEvent(request.data, request.auth);
  } catch (err) {
    const code = err.code || 'internal';
    throw new HttpsError(HTTPS_STATUS[code] || TERMINAL, err.message, { code });
  }
});

// ── Correos de compra → bandeja de Bodega ─────────────────────────────────
// Cada 30 minutos revisa Gmail y deja los correos de proveedores en
// correos_compra (estado "nueva"). No registra compras: una persona las revisa
// en Compra → Correos. Configuración: ver docs/correos-compra.md.
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret, defineString } = require('firebase-functions/params');
const { createImportPurchaseEmails } = require('./import-purchase-emails.js');
const { createGmailFetcher } = require('./gmail-imap.js');

const GMAIL_USER = defineString('GMAIL_USER');
const GMAIL_APP_PASSWORD = defineSecret('GMAIL_APP_PASSWORD');

exports.importarCorreosCompra = onSchedule({
  schedule: 'every 30 minutes',
  timeZone: 'America/Bogota',
  secrets: [GMAIL_APP_PASSWORD],
  timeoutSeconds: 120,
  memory: '256MiB',
}, async () => {
  const importar = createImportPurchaseEmails({
    db,
    fetchMessages: createGmailFetcher({ user: GMAIL_USER.value(), password: GMAIL_APP_PASSWORD.value() }),
  });
  const resumen = await importar();
  console.log('[importarCorreosCompra]', JSON.stringify(resumen));
});

// ── Alertas de clima fuera de la app ──────────────────────────────────────
// Cada 10 minutos compara la última lectura de cada sala con ciclo activo
// contra las bandas de ese ciclo y avisa por correo si el sensor dejó de
// reportar o el clima lleva fuera de banda dos corridas seguidas. No actúa
// sobre la sala ni cambia consignas. Configuración: ver docs/alertas-clima.md.
const { createCheckClimateAlerts } = require('./climate-alerts.js');
const { createGmailNotifier } = require('./gmail-smtp.js');

// Destinatarios separados por coma. Vacío = la misma cuenta GMAIL_USER.
const CLIMATE_ALERT_EMAIL = defineString('CLIMATE_ALERT_EMAIL', { default: '' });

exports.alertasClima = onSchedule({
  schedule: 'every 10 minutes',
  timeZone: 'America/Bogota',
  secrets: [GMAIL_APP_PASSWORD],
  timeoutSeconds: 60,
  memory: '256MiB',
}, async () => {
  const revisar = createCheckClimateAlerts({
    db,
    notify: createGmailNotifier({
      user: GMAIL_USER.value(),
      password: GMAIL_APP_PASSWORD.value(),
      to: CLIMATE_ALERT_EMAIL.value(),
    }),
  });
  const resumen = await revisar();
  console.log('[alertasClima]', JSON.stringify(resumen));
});
