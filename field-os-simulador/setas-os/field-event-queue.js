'use strict';

/**
 * @file field-event-queue.js — Cola offline de eventos de campo (IndexedDB).
 *
 * ObjectStores:
 * - field_events: registros inmutables de eventos
 * - queue_entries: estado mutable de entrega
 * - pending_batch_transitions: reservas por cuenta+lote (evita ediciones concurrentes)
 * - auth_receipts: recibos del servidor cacheados
 */

(function () {
  const isNode = typeof module !== 'undefined' && module.exports;

  const DB_NAME = 'setas-field-events';
  const DB_VERSION = 2;

  const idb = () => (typeof globalThis !== 'undefined' ? globalThis.indexedDB : undefined);

  const reservationKey = (accountId, batchId) => `${accountId}:${batchId}`;

  // Distinguir "no era mía" de "ya no existía": un llamador que reintentara
  // ante un booleano falso no podría diferenciarlos y giraría en vacío.
  const RELEASE_RELEASED = 'released';
  const RELEASE_NOT_OWNER = 'not_owner';
  const RELEASE_ABSENT = 'absent';

  const initializeQueue = (dbName = DB_NAME) => new Promise((resolve, reject) => {
    const req = idb().open(dbName, DB_VERSION);

    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);

    req.onupgradeneeded = (e) => {
      const db = e.target.result;

      if (!db.objectStoreNames.contains('field_events')) {
        db.createObjectStore('field_events', { keyPath: 'id' });
      }

      if (!db.objectStoreNames.contains('queue_entries')) {
        const qe = db.createObjectStore('queue_entries', { keyPath: 'eventId' });
        qe.createIndex('status', 'status');
        qe.createIndex('nextAttemptAt', 'nextAttemptAt');
        qe.createIndex('accountId', 'accountId');
      }

      if (!db.objectStoreNames.contains('pending_batch_transitions')) {
        const pbt = db.createObjectStore('pending_batch_transitions', { keyPath: 'reservationId' });
        pbt.createIndex('accountBatch', ['accountId', 'batchId']);
      }

      if (!db.objectStoreNames.contains('auth_receipts')) {
        db.createObjectStore('auth_receipts', { keyPath: 'eventId' });
      }

      // v2: caché local del estado del lote. Guarda la revisión confirmada por
      // el servidor para que una respuesta demorada no pueda retroceder el
      // estado que ve el operario.
      if (!db.objectStoreNames.contains('batch_cache')) {
        db.createObjectStore('batch_cache', { keyPath: 'batchId' });
      }
    };
  });

  /**
   * Escribe evento, entrada de cola y reserva en una sola transacción.
   * Falla si el lote ya tiene una transición pendiente para esa cuenta.
   */
  const persistFieldEvent = (db, event, queueEntry, accountId) => new Promise((resolve, reject) => {
    const tx = db.transaction(
      ['field_events', 'queue_entries', 'pending_batch_transitions'],
      'readwrite'
    );

    const targetEntityId = (event && event.schemaVersion === 2 && event.entityType === 'container' && event.entityId)
      ? event.entityId
      : event.batchId;
    const reservationId = reservationKey(accountId, targetEntityId);
    const existingReq = tx.objectStore('pending_batch_transitions').get(reservationId);

    existingReq.onsuccess = () => {
      if (existingReq.result) {
        tx.abort();
        reject(new Error('batch_already_has_pending_transition'));
        return;
      }
      try {
        tx.objectStore('field_events').add(event);
        tx.objectStore('queue_entries').add(queueEntry);
        tx.objectStore('pending_batch_transitions').put({
          reservationId,
          accountId,
          batchId: event.batchId,
          entityId: targetEntityId,
          eventId: event.id,
          reservedAt: new Date().toISOString(),
        });
      } catch (e) {
        reject(e);
      }
    };

    existingReq.onerror = () => {
      tx.abort();
      reject(existingReq.error);
    };

    tx.onabort = () => reject(tx.error || new Error('transaction_aborted: persistFieldEvent'));
    tx.onerror = () => reject(tx.error);
    tx.oncomplete = () => resolve();
  });

  const getReservation = (db, accountId, entityOrBatchId) => new Promise((resolve, reject) => {
    const tx = db.transaction('pending_batch_transitions', 'readonly');
    const store = tx.objectStore('pending_batch_transitions');
    const resId = reservationKey(accountId, entityOrBatchId);
    const byKeyReq = store.get(resId);

    byKeyReq.onsuccess = () => {
      if (byKeyReq.result) {
        resolve(byKeyReq.result);
        return;
      }
      const byIndexReq = store.index('accountBatch').get([accountId, entityOrBatchId]);
      byIndexReq.onsuccess = () => resolve(byIndexReq.result || null);
      byIndexReq.onerror = () => reject(byIndexReq.error);
    };
    byKeyReq.onerror = () => reject(byKeyReq.error);
  });

  /**
   * Libera la reserva sólo si pertenece a `expectedEventId`.
   *
   * El guard existe porque una respuesta demorada o duplicada de un evento
   * antiguo llegaría después de que el operario ya creó uno nuevo: sin
   * comparar el id, esa respuesta liberaría la reserva del evento nuevo y
   * dejaría el lote editable mientras sigue habiendo trabajo en vuelo.
   *
   * @returns {Promise<boolean>} true si se liberó; false si la reserva es de otro evento.
   */
  const releaseReservation = (db, accountId, batchId, expectedEventId) => {
    if (!expectedEventId) {
      return Promise.reject(new Error('expectedEventId es obligatorio para liberar una reserva'));
    }
    return new Promise((resolve, reject) => {
      const tx = db.transaction('pending_batch_transitions', 'readwrite');
      const store = tx.objectStore('pending_batch_transitions');
      const reservationId = reservationKey(accountId, batchId);
      const getReq = store.get(reservationId);
      let outcome = RELEASE_ABSENT;

      getReq.onsuccess = () => {
        const current = getReq.result;
        if (!current) return;                                  // ya liberada
        if (current.eventId !== expectedEventId) {              // reserva de otro evento
          outcome = RELEASE_NOT_OWNER;
          return;
        }
        outcome = RELEASE_RELEASED;
        store.delete(reservationId);
      };
      getReq.onerror = () => reject(getReq.error);

      // Sin onabort la promesa nunca se asienta si la transacción se aborta sin
      // error de request (base cerrada, versionchange, excepción en el handler),
      // y el bucle de sincronización quedaría detenido con la reserva retenida.
      tx.onabort = () => reject(tx.error || new Error('transaction_aborted: releaseReservation'));
      tx.onerror = () => reject(tx.error);
      tx.oncomplete = () => resolve(outcome);
    });
  };

  const queryPendingByStatus = (db, status) => new Promise((resolve, reject) => {
    const tx = db.transaction('queue_entries', 'readonly');
    const req = tx.objectStore('queue_entries').index('status').getAll(status);

    req.onsuccess = () => resolve(req.result.map(qe => ({ eventId: qe.eventId, queueEntry: qe })));
    req.onerror = () => reject(req.error);
  });

  const recoverEventsByAccount = (db, accountId) => new Promise((resolve, reject) => {
    const tx = db.transaction(['field_events', 'queue_entries'], 'readonly');
    const eventStore = tx.objectStore('field_events');
    const allQE = tx.objectStore('queue_entries').index('accountId').getAll(accountId);

    allQE.onsuccess = () => {
      const entries = allQE.result;
      if (entries.length === 0) {
        resolve([]);
        return;
      }
      const results = new Array(entries.length);
      let completed = 0;

      entries.forEach((qe, i) => {
        const eventReq = eventStore.get(qe.eventId);
        eventReq.onsuccess = () => {
          results[i] = { event: eventReq.result, queueEntry: qe };
          completed += 1;
          if (completed === entries.length) resolve(results);
        };
        eventReq.onerror = () => reject(eventReq.error);
      });
    };
    allQE.onerror = () => reject(allQE.error);
  });

  /**
   * Borra un evento ya asentado como 'conflict' o 'rejected' (el servidor no
   * guardó nada) para poder crear otro con el mismo id determinista. Nunca
   * toca uno pendiente, confirmado o superado. Libera la reserva si es suya.
   * @returns {Promise<boolean>} true si se borró.
   */
  const removeSettledEvent = (db, eventId) => new Promise((resolve, reject) => {
    const tx = db.transaction(['field_events', 'queue_entries', 'pending_batch_transitions'], 'readwrite');
    let removed = false;
    const qReq = tx.objectStore('queue_entries').get(eventId);
    qReq.onsuccess = () => {
      const qe = qReq.result;
      if (!qe || !['conflict', 'rejected'].includes(qe.status)) return;
      removed = true;
      tx.objectStore('queue_entries').delete(eventId);
      const eReq = tx.objectStore('field_events').get(eventId);
      eReq.onsuccess = () => {
        const ev = eReq.result;
        tx.objectStore('field_events').delete(eventId);
        if (!ev) return;
        const resId = reservationKey(qe.accountId, ev.batchId);
        const rReq = tx.objectStore('pending_batch_transitions').get(resId);
        rReq.onsuccess = () => {
          if (rReq.result && rReq.result.eventId === eventId) tx.objectStore('pending_batch_transitions').delete(resId);
        };
      };
    };
    tx.onabort = () => reject(tx.error || new Error('transaction_aborted: removeSettledEvent'));
    tx.onerror = () => reject(tx.error);
    tx.oncomplete = () => resolve(removed);
  });

  const api = {
    removeSettledEvent,
    RELEASE_RELEASED,
    RELEASE_NOT_OWNER,
    RELEASE_ABSENT,
    initializeQueue,
    persistFieldEvent,
    getReservation,
    releaseReservation,
    queryPendingByStatus,
    recoverEventsByAccount,
  };

  if (isNode) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasFieldEventQueue = api;
})();
