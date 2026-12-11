'use strict';

/**
 * @file field-action-sheet.js — Modelo de vista y confirmación de transiciones de campo.
 *
 * Módulo puro: buildActionSheetModel no realiza I/O, no consulta IndexedDB ni
 * captura fechas en su forma de retorno. La persistencia ocurre únicamente en
 * confirmTransition bajo confirmación explícita del operario.
 */

(function () {
  const isNode = typeof module !== 'undefined' && module.exports;

  const getModel = () => (isNode ? require('./field-events-model.js') : (typeof globalThis !== 'undefined' ? globalThis.SetasFieldEvents : null));
  const getQueue = () => (isNode ? require('./field-event-queue.js') : (typeof globalThis !== 'undefined' ? globalThis.SetasFieldEventQueue : null));
  const getWorkflow = () => (isNode ? require('./setas-os-workflow.js') : (typeof globalThis !== 'undefined' ? globalThis.SetasOSWorkflow : null));
  const getBatchSheet = () => (isNode ? require('./batch-sheet.js') : (typeof globalThis !== 'undefined' ? globalThis.SetasBatchSheet : null));

  /**
   * Resuelve el estado del lote EXACTAMENTE como functions/accept-field-event.js:
   * `lifecycleState`, y si no existe, `estado` normalizado con la misma tabla de
   * alias que usa la ficha. Si las dos partes usaran reglas distintas, la hoja
   * ofrecería transiciones que el servidor rechaza.
   */
  const resolveLifecycleState = (batch) => {
    if (!batch) return DEFAULT_INITIAL_STATE;
    if (batch.lifecycleState) return batch.lifecycleState;
    const bs = getBatchSheet();
    return bs && typeof bs.normalizeLifecycleState === 'function'
      ? bs.normalizeLifecycleState(batch.estado, DEFAULT_INITIAL_STATE)
      : DEFAULT_INITIAL_STATE;
  };
  const getContracts = () => (isNode ? require('./field-event-contracts.js') : (typeof globalThis !== 'undefined' ? globalThis.SetasFieldEventContracts : null));

  // Fuente única compartida de estado inicial (definida en field-event-contracts.js):
  // los lotes creados antes del cuaderno de campo no llevan lifecycleState y
  // su jornada operativa arranca autoritativamente en Inoculación.
  const DEFAULT_INITIAL_STATE = (getContracts() && getContracts().DEFAULT_INITIAL_STATE) || 'inoculated';

  const STATE_LABELS = Object.freeze({
    planned: 'Planificado',
    mix_prepared: 'Mezcla preparada',
    thermal_treatment: 'Tratamiento térmico',
    cooling: 'Enfriamiento',
    inoculated: 'Inoculación',
    incubation: 'Incubación',
    maturation: 'Maduración',
    induction: 'Inducción',
    fruiting: 'Fructificación',
    resting: 'Descanso',
    closed: 'Cerrado',
    quarantine: 'Cuarentena',
    discarded: 'Descartado',
    failed: 'Fallido',
  });

  const PALETTES = Object.freeze({
    idle:        Object.freeze({ bg: 'transparent', border: 'transparent', fg: 'inherit', sub: 'inherit' }),
    saved_local: Object.freeze({ bg: 'var(--status-warn-bg)', border: 'var(--status-warn)', fg: 'var(--status-warn-text)', sub: 'var(--status-warn-text)' }),
    sending:     Object.freeze({ bg: 'color-mix(in srgb, var(--status-info) 10%, var(--paper-50))', border: 'var(--status-info)', fg: 'var(--status-info)', sub: 'var(--status-info)' }),
    confirmed:   Object.freeze({ bg: 'var(--status-ok-bg)', border: 'var(--status-ok-marker)', fg: 'var(--status-ok)', sub: 'var(--status-ok)' }),
    conflict:    Object.freeze({ bg: 'var(--status-error-bg)', border: 'var(--status-error)', fg: 'var(--status-error)', sub: 'var(--status-error)' }),
    rejected:    Object.freeze({ bg: 'var(--status-error-bg)', border: 'var(--status-error)', fg: 'var(--status-error)', sub: 'var(--status-error)' }),
  });
  const SIMULATED_PALETTE = Object.freeze({ bg: 'var(--surface-recessed)', border: 'var(--border-hairline)', fg: 'var(--text-secondary)', sub: 'var(--text-metadata)' });

  const STATUS_HEADINGS = Object.freeze({
    saved_local: 'GUARDADO EN ESTE EQUIPO',
    sending: 'ENVIANDO',
    conflict: 'CONFLICTO',
    rejected: 'RECHAZADO',
  });

  const STATUS_DETAILS = Object.freeze({
    saved_local: 'El evento se guardó en el almacenamiento local de este teléfono/equipo. Se sincronizará automáticamente con el servidor central cuando haya señal.',
    sending: 'Enviando la transición al servidor central.',
    conflict: 'Otro dispositivo ya avanzó este lote. Refrescar y volver a confirmar.',
    rejected: 'El servidor rechazó la transición. El evento no se aplicó.',
  });

  const STATUS_LABELS = Object.freeze({
    idle: 'Listo para registrar',
    saved_local: 'Guardado en este equipo',
    sending: 'Enviando al servidor...',
    confirmed: 'Confirmado por el servidor',
    conflict: 'Conflicto de revisión',
    rejected: 'Rechazado por el servidor',
  });

  const resolveTransitionClass = (to) => {
    try {
      const m = getModel();
      if (m && typeof m.transitionClass === 'function') {
        return m.transitionClass(to);
      }
    } catch (_) {}
    if (to === 'discarded') return 'discard';
    if (to === 'quarantine' || to === 'failed') return 'exception';
    return 'advance';
  };

  /**
   * Construye el modelo de vista puro para la hoja de acción.
   *
   * @param {object} params
   * @param {object} [params.batch]
   * @param {string} [params.batchId]
   * @param {string} [params.state]
   * @param {string[]} [params.allowedTransitions]
   * @param {string} [params.operatorRole]
   * @param {object} [params.queueEntry]
   * @param {boolean} [params.inFlight]
   */
  const buildActionSheetModel = ({
    batch = null,
    batchId = null,
    state = null,
    allowedTransitions = null,
    operatorRole = 'operario',
    queueEntry = null,
    inFlight = false,
    simulated = false,
  } = {}) => {
    const resolvedBatchId = batchId || batch?.id || batch?.codigo || '';

    // Resolver estado: misma regla que el servidor (accept-field-event.js) —
    // asume DEFAULT_INITIAL_STATE ('inoculated'). Nunca lee 'estado' para evitar
    // divergencias entre cliente y servidor.
    const resolvedState = state || resolveLifecycleState(batch);

    const title = resolvedBatchId
      ? `Lote ${batch?.codigo || resolvedBatchId}`
      : 'Lote';

    const subtitle = batch?.especie
      ? batch.especie
      : (resolvedState ? `Estado actual: ${STATE_LABELS[resolvedState] || resolvedState}` : '');

    // Calcular transiciones permitidas si no se suministran explícitamente
    let transitions = allowedTransitions;
    if (!Array.isArray(transitions)) {
      try {
        const wf = getWorkflow();
        const m = getModel();
        const candidates = (resolvedState && wf?.DEFAULT_TRANSITIONS?.[resolvedState]) || [];
        const permitted = (m && m.ROLE_PERMISSIONS?.[operatorRole]) || ['advance'];
        transitions = candidates.filter(to => permitted.includes(m ? m.transitionClass(to) : resolveTransitionClass(to)));
      } catch (_) {
        transitions = [];
      }
    }

    const options = transitions.map(to => ({
      to,
      label: STATE_LABELS[to] || to,
      transitionClass: resolveTransitionClass(to),
    }));

    // El estado deriva EXCLUSIVAMENTE de queueEntry e inFlight, jamás de escrituras optimistas.
    let status = 'idle';
    if (inFlight === true) {
      status = 'sending';
    } else if (queueEntry) {
      const qStatus = queueEntry.status;
      if (qStatus === 'pending' || qStatus === 'retry_wait') {
        status = 'saved_local';
      } else if (qStatus === 'confirmed') {
        status = 'confirmed';
      } else if (qStatus === 'conflict') {
        status = 'conflict';
      } else if (qStatus === 'rejected') {
        status = 'rejected';
      }
    }

    // Un recibo simulado nunca debe leerse como confirmación del servidor: el
    // valor entero del cuaderno es que "confirmado" signifique que el servidor
    // lo tiene, y un prototipo que mienta sobre eso enseña a desconfiar del
    // estado que sí es real.
    // Toda la copia del banner sale de aquí, no del JSX. Cuando sólo el rótulo
    // pequeño respetaba `simulated`, el titular en mayúsculas seguía diciendo
    // CONFIRMADO POR EL SERVIDOR encima de un evento que ningún servidor había
    // visto — la línea que el operario lee de un vistazo contradecía a la letra
    // chica de debajo.
    const isSimulated = status === 'confirmed' && Boolean(simulated);
    const statusLabel = isSimulated
      ? 'Confirmado (simulado — sin servidor)'
      : (STATUS_LABELS[status] || status);
    const statusHeading = status === 'confirmed'
      ? (isSimulated ? 'CONFIRMADO EN SIMULACRO' : 'CONFIRMADO POR EL SERVIDOR')
      : (STATUS_HEADINGS[status] || '');
    const statusDetail = status === 'confirmed'
      ? (isSimulated
        ? 'Servidor simulado: ningún servidor recibió esta transición. Sólo para pruebas.'
        : 'Transición registrada y validada en el servidor central con recibo autorizado.')
      : (STATUS_DETAILS[status] || '');
    const canConfirm = status === 'idle' && options.length > 0;
    const canRefresh = status === 'conflict';

    return {
      title,
      subtitle,
      state: resolvedState,
      options,
      status,
      statusLabel,
      statusHeading,
      statusDetail,
      // Pizarra para el simulacro: ni ámbar (que ya significa "en este equipo")
      // ni verde (que significa "el servidor lo tiene"). El color es lo primero
      // que se lee, así que debe decir "esto no es real" por sí solo.
      statusPalette: isSimulated ? SIMULATED_PALETTE : (PALETTES[status] || PALETTES.idle),
      // El titular ya dice lo mismo en mayúsculas; repetirlo gasta una línea en
      // una pantalla de teléfono sin añadir información.
      showStatusLabel: statusLabel.toUpperCase() !== statusHeading.toUpperCase(),
      simulated: isSimulated,
      canConfirm,
      canRefresh,
    };
  };

  /**
   * Persiste una transición tras confirmación explícita del operario.
   */
  const confirmTransition = async ({
    db,
    batch,
    from,
    to,
    accountId,
    operatorId,
    operatorRole = 'operario',
    expectedBatchRevision = null,
    confirmed = false,
    eventId = null,
  }) => {
    if (confirmed !== true) {
      throw new Error('operator_confirmation_required');
    }

    const model = getModel();
    if (!model) {
      throw new Error('field_events_model_unavailable: field-events-model.js aún no se ha cargado');
    }
    const queue = getQueue();
    if (!queue) {
      throw new Error('field_event_queue_unavailable: field-event-queue.js aún no se ha cargado');
    }

    // Resolver el estado exactamente como el servidor (accept-field-event.js:77):
    // la misma regla que buildActionSheetModel y que el servidor. Nunca `state`:
    // las reglas no lo protegen, así que dejarlo mandar permitiría a un cliente
    // escribirlo y saltarse etapas. Usar aquí un orden distinto haría que la hoja
    // validara contra un estado diferente del que muestra.
    const batchWithState = batch ? {
      ...batch,
      state: resolveLifecycleState(batch),
    } : null;

    // Validar transición contra la máquina de estados y el rol antes de tocar la base de datos
    model.validateTransition(batchWithState, from, to, operatorRole);

    const batchId = batch.id || batch.codigo || batch.batchId;
    const occurredAt = new Date().toISOString();

    // Si expectedBatchRevision no es entero, inferir de batch.revision o defaultear a 0
    const revision = Number.isInteger(expectedBatchRevision)
      ? expectedBatchRevision
      : (Number.isInteger(batch?.revision) ? batch.revision : 0);

    const event = model.createFieldEvent(
      batchId,
      from,
      to,
      operatorId,
      occurredAt,
      revision,
      eventId
    );

    const queueEntry = {
      eventId: event.id,
      accountId,
      status: 'pending',
      attempts: 0,
      enqueuedAt: occurredAt,
    };

    await queue.persistFieldEvent(db, event, queueEntry, accountId);

    return { event, queueEntry };
  };

  /**
   * Persiste una transición a nivel de contenedor (FieldEvent v2) tras confirmación explícita.
   */
  const confirmContainerTransition = async ({
    db,
    container,
    batch,
    from,
    to,
    accountId,
    operatorId,
    operatorRole = 'operario',
    expectedEntityRevision = null,
    expectedBatchRevision = null,
    confirmed = false,
    reasonCode = null,
    notes = null,
  }) => {
    if (confirmed !== true) {
      throw new Error('operator_confirmation_required');
    }

    const model = getModel();
    if (!model) {
      throw new Error('field_events_model_unavailable: field-events-model.js aún no se ha cargado');
    }
    const queue = getQueue();
    if (!queue) {
      throw new Error('field_event_queue_unavailable: field-event-queue.js aún no se ha cargado');
    }

    const containerId = container?.id || container?.codigo || container?.containerId;
    const batchId = batch?.id || batch?.codigo || batch?.batchId || container?.batchId || container?.loteId;

    if (!containerId) {
      throw new Error('invalid_envelope: containerId requerido');
    }
    if (!batchId) {
      throw new Error('invalid_envelope: batchId requerido');
    }

    const currentState = resolveLifecycleState(container || batch);
    model.validateTransition({ state: currentState }, from, to, operatorRole);

    const occurredAt = new Date().toISOString();
    const entityRevision = Number.isInteger(expectedEntityRevision)
      ? expectedEntityRevision
      : (Number.isInteger(container?.revision) ? container.revision : 0);
    const batchRevision = Number.isInteger(expectedBatchRevision)
      ? expectedBatchRevision
      : (Number.isInteger(batch?.revision) ? batch.revision : 0);

    const event = model.createFieldEventV2({
      entityType: 'container',
      entityId: containerId,
      batchId,
      eventType: 'state_transition',
      from,
      to,
      expectedEntityRevision: entityRevision,
      expectedBatchRevision: batchRevision,
      operatorId,
      occurredAt,
      reasonCode,
      notes,
    });

    const queueEntry = {
      eventId: event.id,
      accountId,
      status: 'pending',
      attempts: 0,
      enqueuedAt: occurredAt,
    };

    await queue.persistFieldEvent(db, event, queueEntry, accountId);

    return { event, queueEntry };
  };

  const api = {
    DEFAULT_INITIAL_STATE,
    STATE_LABELS,
    STATUS_LABELS,
    PALETTES,
    SIMULATED_PALETTE,
    buildActionSheetModel,
    confirmTransition,
    confirmContainerTransition,
  };

  if (isNode) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasFieldActionSheet = api;
})();
