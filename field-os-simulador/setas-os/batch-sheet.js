'use strict';

/**
 * @file batch-sheet.js — Ficha operativa canónica del lote para Setas OS.
 *
 * El lote es el núcleo de trazabilidad (SETAS_OS_UX_ARCHITECTURE_V2.md §3). Este
 * módulo reúne en un solo objeto todo lo que la ficha debe exponer —código, especie,
 * etapa y días en etapa, sala, bolsas activas, receta y versión, lote de semilla,
 * inventario consumido, eventos, cosechas, costos, anomalías, próxima acción,
 * bloqueos y evidencia fotográfica— y deriva de ahí:
 *
 *   escanear → resolver lote → mostrar estado → elegir acción válida → registrar → actualizar estado
 *
 * Es lógica pura (mismo patrón UMD que bitacora-model.js / setas-os-workflow.js):
 * no toca React, ni red, ni DOM, y se prueba con `node --test batch-sheet.test.js`.
 *
 * La máquina de estados vive en setas-os-workflow.js y no se duplica aquí: este
 * módulo la consume para validar transiciones y derivar acciones.
 */

(function () {
  const isNode = typeof module !== 'undefined' && module.exports;
  const glob = typeof globalThis !== 'undefined' ? globalThis : this;

  // Las dependencias se resuelven en cada llamada, no al cargar: en el navegador
  // auth-gate.js carga los scripts en listas separadas y el orden entre listas no
  // está garantizado. Un require() de Node sí es estable.
  const workflowRef = () => (isNode ? require('./setas-os-workflow.js') : (glob && glob.SetasOSWorkflow) || null);
  const bitacoraRef = () => (isNode ? require('./bitacora-model.js') : (glob && glob.SetasBitacora) || null);
  const flushForecastRef = () => (isNode ? require('./flush-forecast-engine.js') : (glob && glob.SetasFlushForecast) || null);
  const traceIdentityRef = () => (isNode ? require('./trace-identity.js') : (glob && glob.SetasTraceIdentity) || null);

  const DAY_MS = 86400000;

  /**
   * Vocabulario legado de `lote.estado` → ciclo de vida canónico.
   * La UI no debe inventar nombres locales de etapa (arquitectura §4).
   */
  const LEGACY_STATE_ALIASES = Object.freeze({
    planificado: 'planned',
    planeado: 'planned',
    mezcla: 'mix_prepared',
    mezcla_preparada: 'mix_prepared',
    pasteurizacion: 'thermal_treatment',
    esterilizacion: 'thermal_treatment',
    tratamiento_termico: 'thermal_treatment',
    enfriamiento: 'cooling',
    inoculado: 'inoculated',
    inoculacion: 'inoculated',
    incubacion: 'incubation',
    maduracion: 'maturation',
    induccion: 'induction',
    fructificacion: 'fruiting',
    descanso: 'resting',
    reposo: 'resting',
    completado: 'closed',
    cerrado: 'closed',
    cuarentena: 'quarantine',
    descartado: 'discarded',
    fallido: 'failed',
    // El lote nace en la inoculación, no en la incubación:
    // knowledge_base/06_operations/batch_tracking.md:32 — "Each lot is assigned
    // a unique identifier at inoculation", y el sistema traza el lote "from
    // inoculation through sale or disposal". Mapear `activo` a incubation hacía
    // que la transición inoculado -> incubación nunca se ofreciera al operario,
    // que es justamente el primer registro que hace en campo.
    activo: 'inoculated',
  });

  /**
   * Estados canónicos de bolsa. `aislada` es nuevo: separa "bajo observación
   * por posible contaminación" (aislada) de "confirmada contaminada"
   * (contaminada), porque la decisión operativa y su seguimiento son distintos.
   */
  const BAG_STATES = Object.freeze({
    sana: 'sana',
    dudosa: 'dudosa',
    aislada: 'aislada',
    contaminada: 'contaminada',
    descartada: 'descartada',
  });

  const BAG_STATE_LABELS = Object.freeze({
    sana: 'Sana',
    dudosa: 'Dudosa',
    aislada: 'Aislada',
    contaminada: 'Contaminada',
    descartada: 'Descartada',
  });

  const STATE_LABELS = Object.freeze({
    planned: 'Planificado',
    mix_prepared: 'Mezcla preparada',
    thermal_treatment: 'Tratamiento térmico',
    cooling: 'Enfriamiento',
    inoculated: 'Inoculado',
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

  /**
   * Catálogo de acciones de campo. `requires` es el mínimo que la captura debe
   * pedir antes de registrar el evento; `transitionsTo` marca las que además
   * mueven el estado del lote.
   */
  const ACTION_CATALOG = Object.freeze({
    prepare_mix: { label: 'Preparar mezcla', requires: ['recetaId'], transitionsTo: 'mix_prepared' },
    start_thermal_treatment: { label: 'Iniciar tratamiento térmico', requires: [], transitionsTo: 'thermal_treatment' },
    complete_thermal_treatment: { label: 'Cerrar tratamiento térmico', requires: [], transitionsTo: 'cooling' },
    inoculate: { label: 'Inocular', requires: ['spawnLotId'], transitionsTo: 'inoculated' },
    inspection: { label: 'Registrar inspección', requires: ['observacion'] },
    colonization: { label: 'Registrar colonización', requires: ['porcentaje'] },
    contamination: { label: 'Registrar contaminación', requires: ['foto', 'extension', 'ubicacion', 'decision'] },
    photo: { label: 'Adjuntar foto', requires: ['foto'] },
    move: { label: 'Mover de sala', requires: ['salaDestinoId'] },
    note: { label: 'Nota de campo', requires: ['nota'] },
    riego: { label: 'Riego', requires: [] },
    harvest: { label: 'Registrar cosecha', requires: ['pesoFresco', 'flush'] },
    advance_stage: { label: 'Avanzar etapa', requires: [] },
    close_batch: { label: 'Finalizar lote', requires: [], transitionsTo: 'closed' },
    report_problem: { label: 'Reportar problema', requires: ['observacion'] },
    discard: { label: 'Descartar lote', requires: ['motivo'], transitionsTo: 'discarded' },
  });

  /**
   * Orden de preferencia por estado: la ficha muestra de 3 a 5 acciones, no un
   * formulario universal. Lo que no está en esta lista queda fuera del cajón
   * principal aunque el workflow lo permita.
   */
  const ACTION_PRIORITY = Object.freeze({
    planned: ['prepare_mix', 'note', 'photo', 'discard'],
    mix_prepared: ['start_thermal_treatment', 'note', 'photo', 'discard'],
    thermal_treatment: ['complete_thermal_treatment', 'report_problem', 'note', 'photo'],
    cooling: ['inoculate', 'report_problem', 'note', 'photo'],
    inoculated: ['inspection', 'contamination', 'photo', 'move', 'advance_stage'],
    incubation: ['colonization', 'contamination', 'photo', 'move', 'advance_stage'],
    maturation: ['inspection', 'contamination', 'photo', 'move', 'advance_stage'],
    induction: ['inspection', 'contamination', 'photo', 'move', 'advance_stage'],
    fruiting: ['harvest', 'inspection', 'contamination', 'advance_stage', 'close_batch'],
    resting: ['advance_stage', 'close_batch', 'inspection', 'contamination', 'photo'],
    quarantine: ['contamination', 'inspection', 'photo', 'discard', 'advance_stage'],
    closed: ['note', 'photo'],
    discarded: ['note', 'photo'],
    failed: ['note', 'photo'],
  });

  // `colonization` y `photo` son capturas específicas de campo que se apoyan en
  // los permisos de `inspection` y `note` de la máquina de estados.
  const ACTION_PERMISSION_BASE = Object.freeze({
    colonization: 'inspection',
    photo: 'note',
    // Finalizar es la última transición del ciclo, así que se apoya en el
    // permiso de avance: quien puede mover el lote de etapa puede cerrarlo.
    close_batch: 'advance_stage',
  });

  const MAX_CONTEXTUAL_ACTIONS = 5;

  const toDate = value => {
    if (!value) return null;
    const d = value instanceof Date ? value : new Date(value);
    return Number.isFinite(d.getTime()) ? d : null;
  };

  const daysBetween = (fromValue, toMs) => {
    const from = toDate(fromValue);
    if (!from) return null;
    return Math.max(0, Math.floor((toMs - from.getTime()) / DAY_MS));
  };

  /** Normaliza cualquier `estado` legado al vocabulario canónico del ciclo de vida. */
  const normalizeLifecycleState = (raw, fallback = 'planned') => {
    if (!raw) return fallback;
    const workflow = workflowRef();
    const key = String(raw).trim().toLowerCase();
    if (workflow && workflow.isKnownState(key)) return key;
    return LEGACY_STATE_ALIASES[key] || fallback;
  };

  // Inversa de LEGACY_STATE_ALIASES: el `estado` en español que se escribe junto
  // a cada `lifecycleState` aceptado. Muchos lectores de Bitácora (filtros de
  // lotes activos, métricas, ficha pública) leen `estado`; si el servidor solo
  // escribiera lifecycleState, esos lectores verían el lote en su etapa vieja.
  // normalizeLifecycleState(legacyEstadoFor(s)) === s para todo estado conocido.
  const LEGACY_ESTADO_BY_STATE = Object.freeze({
    planned: 'planificado',
    mix_prepared: 'mezcla_preparada',
    thermal_treatment: 'tratamiento_termico',
    cooling: 'enfriamiento',
    inoculated: 'inoculado',
    incubation: 'incubacion',
    maturation: 'maduracion',
    induction: 'induccion',
    fruiting: 'fructificacion',
    resting: 'reposo',
    closed: 'completado',
    quarantine: 'cuarentena',
    discarded: 'descartado',
    failed: 'fallido',
  });
  const legacyEstadoFor = state => LEGACY_ESTADO_BY_STATE[state] || null;

  const stateLabel = state => STATE_LABELS[state] || state;

  // Catálogo inicial de canastillas plásticas reutilizables configuradas en Tenjo.
  // Nota operativa: taraGramos se define como null (taraSource: 'unverified')
  // hasta que cada canastilla sea calibrada físicamente en báscula.
  const CONFIG_CRATES = Object.freeze([
    Object.freeze({ id: 'crate_CAN-01', codigo: 'CAN-01', taraGramos: null, taraSource: 'unverified', activa: true }),
    Object.freeze({ id: 'crate_CAN-02', codigo: 'CAN-02', taraGramos: null, taraSource: 'unverified', activa: true }),
    Object.freeze({ id: 'crate_CAN-03', codigo: 'CAN-03', taraGramos: null, taraSource: 'unverified', activa: true }),
  ]);

  /**
   * Constructor canónico uniforme de 10 claves para todas las resoluciones.
   * Garantiza que todas las ramas (incluidas unknown y fallos) tengan la misma forma de objeto.
   */
  const emptyResolution = (raw, kind = 'unknown', reason = null) => ({
    kind,
    batchId: null,
    batchCode: null,
    bagId: null,
    crateId: null,
    crateCode: null,
    taraGramos: null,
    taraSource: null,
    raw: raw == null ? '' : String(raw),
    reason,
  });

  // Parámetros de query que definen explícitamente la intención de escaneo
  const INTENT_PARAMS = [
    { key: 'crate', intent: 'crate' },
    { key: 'lote', intent: 'batch' },
    { key: 'batch', intent: 'batch' },
    { key: 'bag', intent: 'bag' },
    { key: 'bolsa', intent: 'bag' },
  ];

  // Nombres de parámetro que llevan el código en una URL de etiqueta o enlace
  // público. `flush`, `utm_*` y compañía viajan al lado y deben ignorarse.
  const SCAN_CODE_PARAMS = ['codigo', 'code', 'lote', 'batch', 'bolsa', 'bag', 'c', 'id'];

  // Un QR ajeno puede traer un `%` suelto: decodeURIComponent lanzaría y se
  // llevaría por delante el escaneo entero, así que el crudo es el respaldo.
  const safeDecode = (value) => {
    try { return decodeURIComponent(value); } catch (err) { return value; }
  };

  const readParamValue = (search, targetKey) => {
    if (!search) return '';
    const normKey = targetKey.toLowerCase();
    const pairs = String(search).split(/[&;]/);
    for (const pair of pairs) {
      const eq = pair.indexOf('=');
      if (eq < 0) continue;
      if (safeDecode(pair.slice(0, eq)).trim().toLowerCase() !== normKey) continue;
      const value = safeDecode(pair.slice(eq + 1).replace(/\+/g, ' ')).trim();
      if (value) return value;
    }
    return '';
  };

  const readScanCodeParam = (search) => {
    if (!search) return '';
    const pairs = String(search).split(/[&;]/);
    for (const key of SCAN_CODE_PARAMS) {
      for (const pair of pairs) {
        const eq = pair.indexOf('=');
        if (eq < 0) continue;
        if (safeDecode(pair.slice(0, eq)).trim().toLowerCase() !== key) continue;
        const value = safeDecode(pair.slice(eq + 1).replace(/\+/g, ' ')).trim();
        if (value) return value;
      }
    }
    return '';
  };

  /**
   * Resuelve el contenido de una etiqueta QR a un objeto operativo uniforme de 10 claves.
   *
   * Acepta código de lote crudo, id interno, código de bolsa (`<lote>-B03`),
   * canastillas reutilizables (`CAN-01`, `setas:crate:CAN-01`), entregas de lote
   * históricas (`CAN-<lote>-F1`), URLs de trazabilidad y deep-links.
   *
   * @param {string} raw Texto leído del QR
   * @param {object} [options]
   * @param {Array} [options.lotes=[]] Lotes registrados
   * @param {Array} [options.bolsas=[]] Bolsas registradas
   * @param {Array} [options.crates=CONFIG_CRATES] Catálogo de canastillas
   * @returns {{
   *   kind: 'batch'|'bag'|'crate'|'crate_unregistered'|'unknown',
   *   batchId: string|null,
   *   batchCode: string|null,
   *   bagId: string|null,
   *   crateId: string|null,
   *   crateCode: string|null,
   *   taraGramos: number|null,
   *   taraSource: string|null,
   *   raw: string,
   *   reason: string|null
   * }}
   */
  const resolveScan = (raw, { lotes = [], bolsas = [], crates = CONFIG_CRATES } = {}) => {
    const text = raw == null ? '' : String(raw).trim();
    if (!text) return emptyResolution(raw, 'unknown', 'empty_payload');

    // Compatibilidad y parsing rápido de query
    const query = text.includes('?') ? text.slice(text.indexOf('?') + 1) : '';
    const queryCodeFallback = readScanCodeParam(query);

    const ti = traceIdentityRef();
    const identity = ti && ti.resolveTraceIdentity ? ti.resolveTraceIdentity(raw) : null;
    if (!identity || !identity.valid) {
      let failReason = identity ? identity.reason : 'invalid_payload';
      if (identity && identity.intent === 'crate' && (failReason === 'invalid-crate-code' || failReason === 'invalid_crate_code')) {
        failReason = 'unregistered_crate';
      }
      return emptyResolution(text, 'unknown', failReason);
    }

    const norm = s => String(s == null ? '' : s).trim().toLowerCase();

    // 1. Detección de colisión / ambigüedad si no hubo intención explícita:
    // Si el código coincide simultáneamente con más de una entidad en los catálogos proporcionados
    if (!identity.intent) {
      const candidateCode = identity.crateCode || identity.batchCode;
      const targetNorm = norm(candidateCode);
      const matchedCrateInCat = crates.find(c => norm(c.codigo) === targetNorm || norm(c.id) === targetNorm);
      const isCrateSyntax = ti.CRATE_CODE_REGEX ? ti.CRATE_CODE_REGEX.test(candidateCode) : /^CAN-\d{1,4}$/i.test(candidateCode);
      const hasCrateMatch = Boolean(matchedCrateInCat || isCrateSyntax);
      const hasLotMatch = lotes.some(l => norm(l.codigo) === targetNorm || norm(l.id) === targetNorm);
      const hasBagMatch = bolsas.some(b => norm(b.codigo) === targetNorm || norm(b.id) === targetNorm);

      if ((hasCrateMatch && hasLotMatch) || (hasCrateMatch && hasBagMatch) || (hasLotMatch && hasBagMatch)) {
        return emptyResolution(text, 'unknown', 'ambiguous_identifier');
      }
    }

    // 2. Canastillas (crate)
    if (identity.kind === 'crate') {
      const targetNorm = norm(identity.crateCode);
      const matchedCrate = crates.find(c => norm(c.codigo) === targetNorm || norm(c.id) === targetNorm);
      if (matchedCrate) {
        if (matchedCrate.activa === false) {
          const res = emptyResolution(text, 'unknown', 'inactive_crate');
          res.crateId = matchedCrate.id;
          res.crateCode = matchedCrate.codigo;
          return res;
        }
        const res = emptyResolution(text, 'crate', null);
        res.crateId = matchedCrate.id;
        res.crateCode = matchedCrate.codigo;
        res.taraGramos = matchedCrate.taraGramos ?? null;
        res.taraSource = matchedCrate.taraSource ?? 'unverified';
        return res;
      }
      const res = emptyResolution(text, 'crate_unregistered', 'unregistered_crate');
      res.crateCode = identity.crateCode;
      return res;
    }

    // 3. Bolsas (bag)
    if (identity.kind === 'bag') {
      const bagNorm = norm(identity.bagCode);
      const batchNorm = norm(identity.batchCode);
      const matchedBag = bolsas.find(b => norm(b.codigo) === bagNorm || norm(b.id) === bagNorm);
      const parentLot = lotes.find(l => norm(l.codigo) === batchNorm || norm(l.id) === batchNorm);

      if (matchedBag) {
        const resolvedParent = parentLot || lotes.find(l => l.id === matchedBag.loteId) || null;
        const res = emptyResolution(text, 'bag', null);
        res.batchId = matchedBag.loteId || (resolvedParent ? resolvedParent.id : null);
        res.batchCode = resolvedParent ? (resolvedParent.codigo || resolvedParent.id) : identity.batchCode;
        res.bagId = matchedBag.id;
        return res;
      }

      // Si la bolsa específica no está en el array bolsas pero el lote padre sí, cae al lote (resolved_by_prefix)
      if (parentLot) {
        const res = emptyResolution(text, 'batch', 'resolved_by_prefix');
        res.batchId = parentLot.id;
        res.batchCode = parentLot.codigo || parentLot.id;
        return res;
      }

      return emptyResolution(text, 'unknown', 'no_match');
    }

    // 4. Flush (histórico o por query)
    if (identity.kind === 'flush') {
      const batchNorm = norm(identity.batchCode);
      const matchedLot = lotes.find(l => norm(l.codigo) === batchNorm || norm(l.id) === batchNorm);
      if (matchedLot) {
        const res = emptyResolution(text, 'batch', null);
        res.batchId = matchedLot.id;
        res.batchCode = matchedLot.codigo || matchedLot.id;
        return res;
      }
      return emptyResolution(text, 'unknown', 'historical_batch_not_found');
    }

    // 5. Lote Maestro (batch)
    if (identity.kind === 'batch') {
      const batchNorm = norm(identity.batchCode);
      const matchedLot = lotes.find(l => norm(l.codigo) === batchNorm || norm(l.id) === batchNorm);
      if (matchedLot) {
        const res = emptyResolution(text, 'batch', null);
        res.batchId = matchedLot.id;
        res.batchCode = matchedLot.codigo || matchedLot.id;
        return res;
      }

      // Solo en un sentido: el código escaneado EXTIENDE un lote conocido
      // (p.ej. la etiqueta de una bolsa aún sin registro). Nunca al revés: que
      // un lote empiece por lo escaneado mandaba SDP-L1 a SDP-L10 cuando L1 no
      // estaba cargado. Si varios lotes encajan gana el más específico (el
      // código más largo), no el primero de la lista.
      const prefixedLot = lotes
        .filter(l => l.codigo && batchNorm.startsWith(norm(l.codigo) + '-'))
        .sort((a, b) => norm(b.codigo).length - norm(a.codigo).length)[0];
      if (prefixedLot) {
        const res = emptyResolution(text, 'batch', 'resolved_by_prefix');
        res.batchId = prefixedLot.id;
        res.batchCode = prefixedLot.codigo;
        return res;
      }

      return emptyResolution(text, 'unknown', 'no_match');
    }

    return emptyResolution(text, 'unknown', 'no_match');
  };

  const buildEventTimeline = ({ lote, bolsas, cosechas, events, incidencias, nowMs }) => {
    const timeline = [];

    const push = (at, type, title, meta, kind, extra) => {
      timeline.push(Object.assign({ at: at || null, type, title, meta: meta || '', provenance: kind || 'manual' }, extra || {}));
    };

    // El lote nace con las fechas del plan: hasta llegar a cada etapa no son
    // hechos. Un lote descartado o fallido se juzga por la etapa de la que salió.
    let etapa = normalizeLifecycleState(lote.lifecycleState || lote.estado);
    if (etapa === 'discarded' || etapa === 'failed') {
      const salida = events.filter(e => e.type === 'batch_state_transition' && (e.payload?.to ?? e.to) === etapa).slice(-1)[0];
      etapa = (salida && (salida.payload?.from ?? salida.from)) || etapa;
    }
    const mezclado = etapa !== 'planned';
    const inoculado = !['planned', 'mix_prepared', 'thermal_treatment', 'cooling'].includes(etapa);

    if (mezclado && lote.fechaMezcla) push(lote.fechaMezcla, 'mix_prepared', 'Mezcla preparada', lote.fechaMezcla, 'manual');
    if (inoculado && lote.fechaInoculacion) {
      const spawn = lote.spawnLotId || (lote.spawnLot && lote.spawnLot.id) || null;
      push(lote.fechaInoculacion, 'inoculated', 'Inoculación', spawn ? `spawn ${spawn}` : lote.fechaInoculacion, 'manual');
    }

    bolsas.forEach(b => {
      if (b.col100) push(b.col100, 'colonization', `Colonización 100% · ${b.codigo || b.id}`, b.col100, 'manual', { bagId: b.id });
      if (b.estado === 'contaminada') {
        push(b.fechaDescarte || b.fechaContaminacion || null, 'contamination', `Contaminación · ${b.codigo || b.id}`,
          b.motivoDescarte || b.observaciones || 'Sin causa registrada', 'manual', { bagId: b.id, photo: b.foto || null });
      }
    });

    cosechas.forEach(c => {
      push(c.fecha, 'harvest', `Cosecha · flush ${c.flush || 1}`, `${c.pesoFresco || 0} g · ${c.codigo || ''}`.trim(), 'measured', { cosechaId: c.id });
    });

    incidencias.forEach((inc, i) => {
      push(inc.at || inc.startAt || inc.fecha || null, 'incident', inc.title || inc.msg || 'Incidencia ambiental',
        inc.detail || inc.roomId || '', 'measured', { incidentId: inc.id || `inc-${i}` });
    });

    // Eventos ya persistidos en el lote (transiciones de estado y capturas de campo).
    events.forEach(ev => {
      if (ev.type === 'batch_state_transition') {
        const payload = ev.payload || {};
        const from = payload.from ?? ev.from;
        const to = payload.to ?? ev.to;
        push(ev.at, ev.type, `Transición ${stateLabel(from)} → ${stateLabel(to)}`, payload.reason || ev.reason || ev.operatorId || '', 'manual', { eventId: ev.id || null });
      } else {
        const spec = ACTION_CATALOG[ev.action || ev.type];
        const detalle = ev.payload || {};
        push(ev.at, ev.type || ev.action || 'event', (spec && spec.label) || ev.title || 'Evento de campo',
          ev.nota || ev.observacion || ev.reason || detalle.nota || detalle.observacion || detalle.motivo || '', ev.provenance || 'manual',
          { eventId: ev.id || null, photo: ev.foto || ev.photo || null });
      }
    });

    return timeline.sort((a, b) => {
      const ta = toDate(a.at);
      const tb = toDate(b.at);
      const va = ta ? ta.getTime() : nowMs;
      const vb = tb ? tb.getTime() : nowMs;
      return vb - va;
    });
  };

  /**
   * Construye la ficha operativa canónica del lote.
   *
   * @param {object} params
   * @param {object} params.lote Lote de bitácora/producción
   * @param {Array<object>} [params.bolsas] Bolsas de todos los lotes (se filtran por loteId)
   * @param {Array<object>} [params.cosechas] Cosechas de todos los lotes
   * @param {Array<object>} [params.events] Eventos ya registrados del lote
   * @param {Array<object>} [params.incidencias] Incidencias ambientales
   * @param {object} [params.room] Sala actual resuelta por id
   * @param {object} [params.recipe] Receta vinculada resuelta por id
   * @param {Array<object>} [params.inventoryLots] Lotes de insumo consumidos
   * @param {object} [params.spawnLot] Lote de semilla resuelto
   * @param {string} [params.role] Rol del operador para derivar acciones
   * @param {number} [params.nowMs] Reloj inyectable
   * @returns {object} Ficha canónica `setas.batch-sheet.v1`
   */
  const buildBatchSheet = ({
    lote,
    bolsas = [],
    cosechas = [],
    events = [],
    incidencias = [],
    room = null,
    recipe = null,
    inventoryLots = null,
    spawnLot = null,
    role = 'operario',
    nowMs = Date.now(),
  } = {}) => {
    if (!lote || !lote.id) throw new Error('lote válido con id es requerido');

    const bitacora = bitacoraRef();
    const batchId = lote.id;
    const loteBolsas = bolsas.filter(b => b.loteId === batchId);
    const loteCosechas = cosechas.filter(c => c.loteId === batchId);
    const loteEventos = events.filter(e => !e.batchId || e.batchId === batchId);
    const loteIncidencias = incidencias.filter(inc => {
      if (Array.isArray(inc.loteIds)) return inc.loteIds.includes(batchId);
      if (inc.loteId) return inc.loteId === batchId;
      return false;
    });

    const state = normalizeLifecycleState(lote.lifecycleState || lote.estado);
    const stats = bitacora && bitacora.calcLoteStats ? bitacora.calcLoteStats(lote, loteBolsas, loteCosechas) : null;

    // Días en la etapa actual: la última transición manda; si el lote nunca ha
    // transicionado se usa la inoculación y, en su defecto, la mezcla.
    const transitions = loteEventos.filter(e => e.type === 'batch_state_transition' && (e.payload?.to ?? e.to) === state);
    const lastTransitionAt = transitions.length
      ? transitions.map(e => e.at).sort().slice(-1)[0]
      : (lote.stageSince || null);
    const stageSince = lastTransitionAt || lote.fechaInoculacion || lote.fechaMezcla || null;

    const bagsActive = loteBolsas.length
      ? loteBolsas.filter(b => !['descartada', 'contaminada', 'aislada'].includes(b.estado)).length
      : (parseInt(lote.numBolsas, 10) || 0);

    const bagsIsolated = loteBolsas.filter(b => b.estado === 'aislada').length;

    const recipeRef = recipe || lote.recipeRef || lote.recetaSnapshot || null;
    const recipeId = (recipeRef && (recipeRef.id || recipeRef.recipeId)) || lote.recetaId || null;
    const recipeVersion = (recipeRef && (recipeRef.version || recipeRef.v)) || lote.recetaVersion || null;

    const resolvedSpawn = spawnLot || lote.spawnLot ||
      (lote.spawnLotId ? { id: lote.spawnLotId } : null) ||
      (lote.spawnKg ? { id: null, kg: lote.spawnKg, costKg: lote.spawnCostKg } : null);

    const consumedInventory = (inventoryLots || lote.ingredientLots || lote.insumoLots || []).map(x => ({
      lotId: x.lotId || x.id || null,
      ingredienteId: x.ingredienteId || x.ingredientId || null,
      nombre: x.nombre || x.name || null,
      kg: x.kg ?? x.cantidad ?? (x.unidad === 'ud' ? null : x.quantity) ?? null,
      costoCop: x.costoCop != null ? x.costoCop : (x.costo != null ? x.costo : null),
    }));

    const roomId = (room && room.id) || lote.sala || lote.ubicacion || lote.roomId || null;

    const timeline = buildEventTimeline({ lote, bolsas: loteBolsas, cosechas: loteCosechas, events: loteEventos, incidencias: loteIncidencias, nowMs });
    const photos = timeline.filter(e => e.photo).map(e => ({ at: e.at, type: e.type, photo: e.photo, bagId: e.bagId || null }));

    // Anomalías: lo que exige decisión operativa aunque nadie haya abierto un ticket.
    const anomalies = [];
    if (stats && stats.contPct > 0) {
      anomalies.push({
        kind: 'contamination',
        severity: stats.contPct >= 20 ? 'critical' : 'warning',
        detail: `${stats.bolsasContaminadas}/${stats.numBolsas} bolsas contaminadas (${stats.contPct.toFixed(0)}%)`,
      });
    }
    if (bagsIsolated > 0) {
      anomalies.push({ kind: 'isolation', severity: 'warning', detail: `${bagsIsolated} bolsa(s) aislada(s) en observación` });
    }
    loteIncidencias.forEach(inc => {
      anomalies.push({ kind: 'environment', severity: inc.severity || 'warning', detail: inc.title || inc.msg || inc.detail || 'Incidencia ambiental', incidentId: inc.id || null });
    });
    // La estimada es del ciclo completo: compararla a mitad de cosecha alarmaría siempre.
    if (state === 'closed' && stats && stats.varianzaEB != null && stats.varianzaEB <= -15) {
      anomalies.push({ kind: 'yield', severity: 'warning', detail: `EB real ${stats.be.toFixed(0)}% vs ${stats.ebEstimada}% estimada de la receta` });
    }

    // Bloqueos: lo que impide avanzar. Se muestran para explicar por qué falta
    // una acción, no para ofrecer una transición inválida.
    const blocks = [];
    if (!recipeId) blocks.push({ code: 'recipe_unlinked', detail: 'El lote no tiene receta vinculada por id' });
    if (!roomId) blocks.push({ code: 'room_unlinked', detail: 'El lote no tiene sala asignada' });
    if (!resolvedSpawn || !resolvedSpawn.id) blocks.push({ code: 'spawn_unlinked', detail: 'El lote no registra lote de semilla' });
    if (stats && stats.contPct >= 20) blocks.push({ code: 'contamination_threshold', detail: 'Contaminación ≥20%: requiere decisión antes de avanzar etapa' });

    const traceability = {
      recipeLinked: Boolean(recipeId),
      roomLinked: Boolean(roomId),
      spawnLinked: Boolean(resolvedSpawn && resolvedSpawn.id),
      inventoryLinked: consumedInventory.some(i => i.lotId),
      harvestsLinked: loteCosechas.length > 0,
      eventsLinked: timeline.length > 0,
    };
    const traceabilityKeys = Object.keys(traceability);
    const completenessPct = Math.round((traceabilityKeys.filter(k => traceability[k]).length / traceabilityKeys.length) * 1000) / 10;

    const sheet = {
      schema: 'setas.batch-sheet.v1',
      batchId,
      code: lote.codigo || batchId,
      species: lote.especie || lote.sKey || null,
      speciesScientific: lote.especieCientifico || null,
      state,
      stateLabel: stateLabel(state),
      stageSince,
      daysInStage: daysBetween(stageSince, nowMs),
      ageDays: daysBetween(lote.fechaInoculacion || lote.fechaMezcla, nowMs),
      room: room ? { id: room.id, name: room.name || room.id } : (roomId ? { id: roomId, name: roomId } : null),
      bagsActive,
      bagsIsolated,
      bagsTotal: loteBolsas.length || (parseInt(lote.numBolsas, 10) || 0),
      recipe: recipeId || recipeRef ? {
        id: recipeId,
        name: (recipeRef && (recipeRef.name || recipeRef.nombre)) || null,
        version: recipeVersion,
      } : null,
      spawnLot: resolvedSpawn ? Object.assign({}, resolvedSpawn) : null,
      consumedInventory,
      timeline,
      harvests: loteCosechas.map(c => ({
        id: c.id, flush: c.flush || 1, fecha: c.fecha || null,
        pesoFrescoG: parseFloat(c.pesoFresco) || 0, calidad: c.calidad != null ? c.calidad : null,
      })),
      costs: stats ? {
        incurredTotalCop: stats.costoIncurridoTotal,
        perBagCop: stats.costoIncurridoPorBolsa,
        perKgHarvestedCop: stats.costoRealPorKgCosechado,
        breakdown: stats.costoDesglose,
        revenueCop: stats.ingresoRealTotal,
        marginCop: stats.margenRealTotal,
      } : null,
      outcomes: stats ? {
        biologicalEfficiencyPct: stats.be,
        totalFreshKg: stats.totalFresco,
        contaminationPct: stats.contPct,
        colonizationDays: stats.diasCol,
      } : null,
      flushForecast: (() => {
        const flushEngine = flushForecastRef();
        if (!flushEngine || typeof (flushEngine.calculateRemainingFlushes || flushEngine.calculateLotYieldAndFlushes) !== 'function') {
          return null;
        }
        const calcFn = flushEngine.calculateRemainingFlushes || flushEngine.calculateLotYieldAndFlushes;
        const maxHarvestedFlush = loteCosechas.reduce((m, c) => Math.max(m, parseInt(c.flush, 10) || 0), 0);
        const validHarvests = loteCosechas.filter(c => c && c.fecha);
        const lastHarvest = [...validHarvests].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())[0];
        try {
          return calcFn(lote, {
            currentFlush: maxHarvestedFlush,
            lastFlushDate: lastHarvest ? lastHarvest.fecha : null,
            eb: stats?.ebEstimada || lote.eb || lote.ebEstimada || (lote.recipeRef && lote.recipeRef.eb) || stats?.be,
            contamRate: stats ? (stats.contPct / 100) : (lote.contamRate ?? 0),
          });
        } catch (err) {
          return null;
        }
      })(),
      anomalies,
      blocks,
      photos,
      traceability,
      completenessPct,
      generatedAt: new Date(nowMs).toISOString(),
    };

    sheet.actions = contextualActions(sheet, { role });
    sheet.nextAction = sheet.actions.length ? sheet.actions[0] : null;
    return sheet;
  };

  /**
   * Deriva las acciones válidas AHORA a partir del estado y de los permisos del
   * rol. Devuelve como máximo cinco: la ficha ofrece decisiones, no un formulario
   * universal. Las transiciones inválidas no se devuelven deshabilitadas —
   * simplemente no están.
   *
   * @param {object} sheet Ficha construida por buildBatchSheet (o `{state, blocks}`)
   * @param {object} [options] { role, limit }
   * @returns {Array<{action:string,label:string,requires:string[],transitionsTo:?string,blockedBy:?string}>}
   */
  const contextualActions = (sheet, { role = 'operario', limit = MAX_CONTEXTUAL_ACTIONS } = {}) => {
    const workflow = workflowRef();
    if (!sheet || !sheet.state) return [];
    const state = sheet.state;
    const allowed = new Set(workflow ? workflow.validActions(state, role) : []);
    const blocks = sheet.blocks || [];
    const hardBlock = blocks.find(b => b.code === 'contamination_threshold') || null;

    const ordered = ACTION_PRIORITY[state] || [];
    const out = [];
    ordered.forEach(action => {
      if (out.length >= limit) return;
      const permissionKey = ACTION_PERMISSION_BASE[action] || action;
      if (!allowed.has(permissionKey)) return;
      const spec = ACTION_CATALOG[action];
      if (!spec) return;
      // Un bloqueo duro no oculta la acción de avance: se muestra con su motivo
      // porque el operario necesita saber por qué no puede avanzar.
      const blockedBy = action === 'advance_stage' && hardBlock ? hardBlock.code : null;
      out.push({
        action,
        label: spec.label,
        requires: [...spec.requires],
        transitionsTo: spec.transitionsTo || null,
        blockedBy,
      });
    });
    return out;
  };

  const hashEvent = payload => {
    // Hash FNV-1a de 32 bits en hex: encadena los eventos para detectar
    // reescrituras del historial sin arrastrar una dependencia de crypto al
    // navegador. No es criptográfico y no pretende serlo.
    const text = JSON.stringify(payload);
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
  };

  /**
   * Añade un evento inmutable al historial del lote. Cada evento queda congelado
   * y encadenado al anterior por `prevHash`, de modo que el historial sólo crece:
   * corregir un dato exige un evento nuevo, no editar uno viejo.
   *
   * @param {Array<object>} log Historial existente (no se muta)
   * @param {object} event { batchId, action|type, operatorId, at, payload }
   * @returns {Array<object>} Historial nuevo con el evento añadido
   */
  // Sufijo aleatorio para ids de documento. Date.now() solo no basta: dos
  // eventos del mismo lote en el mismo milisegundo (un doble toque) daban el
  // mismo id, y como eventos_cultivo solo admite crear, el segundo se rechazaba
  // y quedaba atascado en la cola. __harness.html corre en file://, donde
  // crypto puede faltar: entonces se usa Math.random.
  const randomSuffix = () => {
    const c = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
    if (c && typeof c.getRandomValues === 'function') {
      const bytes = c.getRandomValues(new Uint8Array(4));
      return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    }
    return Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
  };

  const appendBatchEvent = (log = [], event = {}) => {
    const action = event.action || event.type;
    if (!event.batchId) throw new Error('batchId es requerido para registrar un evento de lote');
    if (!action) throw new Error('action es requerida para registrar un evento de lote');
    if (!event.operatorId) throw new Error('operatorId es requerido para registrar un evento de lote');

    const spec = ACTION_CATALOG[action];
    if (spec) {
      const payload = event.payload || {};
      const missing = spec.requires.filter(field => payload[field] == null || payload[field] === '');
      if (missing.length) {
        throw new Error(`Faltan campos obligatorios para "${action}": ${missing.join(', ')}`);
      }
    }

    const prev = log.length ? log[log.length - 1] : null;
    const seq = prev ? prev.seq + 1 : 1;
    const base = {
      // El sufijo hace único el id por defecto. `${batchId}-${seq}` solo no
      // bastaba: dos dispositivos sin señal que añaden un evento al mismo lote
      // creaban ambos L1-5, y sync-merge (unionList deduplica por id)
      // descartaba uno de los dos sin aviso al fusionar.
      id: event.id || `${event.batchId}-${seq}-${randomSuffix()}`,
      seq,
      batchId: event.batchId,
      type: event.type && event.type !== action ? event.type : 'batch_event',
      action,
      operatorId: event.operatorId,
      at: event.at || new Date().toISOString(),
      payload: Object.freeze(Object.assign({}, event.payload || {})),
      prevHash: prev ? prev.hash : null,
    };
    const entry = Object.freeze(Object.assign(base, { hash: hashEvent(base) }));
    return Object.freeze([...log, entry]);
  };

  /** Verifica que un historial no haya sido reescrito ni reordenado. */
  const verifyEventChain = (log = []) => {
    for (let i = 0; i < log.length; i++) {
      const entry = log[i];
      const prev = i > 0 ? log[i - 1] : null;
      if (entry.seq !== i + 1) return { valid: false, brokenAt: i, reason: 'seq_out_of_order' };
      if (entry.prevHash !== (prev ? prev.hash : null)) return { valid: false, brokenAt: i, reason: 'prev_hash_mismatch' };
      const { hash, ...rest } = entry;
      if (hashEvent(rest) !== hash) return { valid: false, brokenAt: i, reason: 'payload_tampered' };
    }
    return { valid: true, brokenAt: null, reason: null };
  };

  /**
   * Acción rápida de contaminación: foto, extensión, ubicación y decisión son
   * obligatorias, porque una contaminación sin esos cuatro datos no sirve para
   * decidir ni para aprender.
   */
  const contaminationEvent = ({ batchId, operatorId, foto, extension, ubicacion, decision, bagIds = [], nota = '', at = null }) => {
    const DECISIONS = ['aislar', 'descartar_bolsa', 'descartar_lote', 'observar'];
    if (!DECISIONS.includes(decision)) {
      throw new Error(`decision debe ser una de: ${DECISIONS.join(', ')}`);
    }
    return {
      batchId,
      action: 'contamination',
      operatorId,
      at,
      payload: { foto, extension, ubicacion, decision, bagIds: [...bagIds], nota },
    };
  };

  /**
   * Tipos de evento reportables desde el escáner QR del action sheet móvil
   * (ver "Reportar evento" en simulador-app.jsx). Viven en su propia
   * colección Firestore `eventos_cultivo` — no reemplazan ni duplican el
   * historial inmutable de `appendBatchEvent`, aunque Riego y Observación
   * también se reflejan ahí para que aparezcan en la línea de tiempo del lote.
   */
  const CULTIVO_EVENT_TIPOS = Object.freeze(['observacion', 'riego', 'contaminacion', 'cosecha_parcial']);

  /**
   * Construye el documento de un evento de cultivo reportado por QR. Lógica
   * pura: no escribe a Firestore (eso lo hace firebase/eventos-cultivo-sync.js
   * con este mismo objeto) ni muta nada — solo valida y da forma al payload.
   *
   * @param {object} params
   * @param {string} params.batchId Lote resuelto por el escáner
   * @param {?string} [params.bagId] Bolsa resuelta por el escáner, si la hubo
   * @param {'observacion'|'riego'|'contaminacion'|'cosecha_parcial'} params.tipo
   * @param {string} params.operatorId Operador con sesión activa que escaneó
   * @param {string} [params.nota] Texto libre (obligatorio para 'observacion')
   * @param {string} [params.at] Timestamp ISO inyectable (por defecto: ahora)
   * @returns {{id:string,batchId:string,bagId:?string,tipo:string,operatorId:string,nota:string,at:string,source:string}}
   */
  const buildCultivoEvento = ({ batchId, bagId = null, tipo, operatorId, nota = '', at = null } = {}) => {
    if (!batchId) throw new Error('batchId es requerido para registrar un evento de cultivo');
    if (!CULTIVO_EVENT_TIPOS.includes(tipo)) {
      throw new Error(`tipo debe ser uno de: ${CULTIVO_EVENT_TIPOS.join(', ')}`);
    }
    if (!operatorId) throw new Error('operatorId es requerido para registrar un evento de cultivo');
    if (tipo === 'observacion' && !String(nota || '').trim()) {
      throw new Error('nota es requerida para un evento de tipo "observacion"');
    }
    return {
      id: `EVC_${batchId}_${Date.now()}_${randomSuffix()}`,
      batchId,
      bagId: bagId || null,
      tipo,
      operatorId,
      nota: String(nota || '').trim(),
      at: at || new Date().toISOString(),
      source: 'qr_scan',
    };
  };

  /**
   * Aplica una acción a la ficha: valida que sea válida ahora, construye el
   * evento inmutable y devuelve el estado resultante. Es el paso
   * `registrar → actualizar estado` del flujo de captura.
   *
   * @returns {{event:object, log:Array<object>, state:string, transitioned:boolean}}
   */
  const applyAction = ({ sheet, action, operatorId, payload = {}, log = [], role = 'operario', at = null, targetState = null }) => {
    const workflow = workflowRef();
    const available = contextualActions(sheet, { role });
    const match = available.find(a => a.action === action);
    if (!match) throw new Error(`Acción "${action}" no es válida para un lote en estado "${sheet.state}"`);
    if (match.blockedBy) throw new Error(`Acción "${action}" bloqueada por: ${match.blockedBy}`);

    const nextLog = appendBatchEvent(log, { batchId: sheet.batchId, action, operatorId, at, payload });

    let state = sheet.state;
    let transitioned = false;
    const desired = targetState || match.transitionsTo ||
      (action === 'advance_stage' && workflow ? (workflow.DEFAULT_TRANSITIONS[sheet.state] || [])[0] : null);

    if (desired && workflow && workflow.canTransition(sheet.state, desired)) {
      const transition = workflow.transitionEvent({
        batchId: sheet.batchId, from: sheet.state, to: desired, operatorId,
        at: at || undefined, reason: payload.motivo || null,
      });
      state = desired;
      transitioned = true;
      return {
        event: nextLog[nextLog.length - 1],
        log: appendBatchEvent(nextLog, {
          batchId: sheet.batchId, action: 'advance_stage', type: 'batch_state_transition',
          operatorId, at: transition.at, payload: { from: transition.from, to: transition.to, reason: transition.reason },
        }),
        state,
        transitioned,
      };
    }
    if (desired && !transitioned) {
      throw new Error(`Transición inválida de "${sheet.state}" a "${desired}"`);
    }

    return { event: nextLog[nextLog.length - 1], log: nextLog, state, transitioned };
  };

  /**
   * Indicadores de éxito del modelo de ficha, calculados sobre las fichas ya
   * construidas. Lo que no se puede derivar de una ficha (intentos de transición
   * inválida, operaciones iniciadas por QR) se inyecta como contadores del runtime.
   *
   * @param {Array<object>} sheets Fichas construidas por buildBatchSheet
   * @param {object} [counters] { invalidTransitionAttempts, qrStartedOps, totalFieldOps, inspectionDurationsMs }
   */
  const batchScoreboard = (sheets = [], counters = {}) => {
    const total = sheets.length;
    const pct = n => (total ? Math.round((n / total) * 1000) / 10 : null);
    const closed = sheets.filter(s => s.state === 'closed');
    const durations = counters.inspectionDurationsMs || [];

    return {
      batches: total,
      // % de eventos vinculados a un lote: por construcción la ficha sólo contiene
      // eventos del lote, así que aquí se mide cuántas fichas tienen historial.
      eventsLinkedPct: pct(sheets.filter(s => s.timeline.length > 0).length),
      batchesWithoutNextActionPct: pct(sheets.filter(s => !s.nextAction).length),
      batchesWithoutRecipeOrRoomPct: pct(sheets.filter(s => !s.traceability.recipeLinked || !s.traceability.roomLinked).length),
      avgTraceabilityCompletenessPct: total
        ? Math.round((sheets.reduce((sum, s) => sum + s.completenessPct, 0) / total) * 10) / 10
        : null,
      closedBatchTraceabilityPct: closed.length
        ? Math.round((closed.reduce((sum, s) => sum + s.completenessPct, 0) / closed.length) * 10) / 10
        : null,
      blockedBatches: sheets.filter(s => s.blocks.length > 0).length,
      invalidTransitionAttempts: counters.invalidTransitionAttempts || 0,
      qrStartedOpsPct: counters.totalFieldOps
        ? Math.round(((counters.qrStartedOps || 0) / counters.totalFieldOps) * 1000) / 10
        : null,
      medianInspectionMs: durations.length
        ? [...durations].sort((a, b) => a - b)[Math.floor(durations.length / 2)]
        : null,
    };
  };

  const actionConsequences = (sheet, action, payload = {}, options = {}) => {
    const workflow = workflowRef();
    const role = options.role || 'operario';
    const available = contextualActions(sheet, { role });
    const match = available.find(a => a.action === action);
    if (!match) throw new Error(`Acción "${action}" no es válida para un lote en estado "${sheet.state}"`);
    if (match.blockedBy) throw new Error(`Acción "${action}" bloqueada por: ${match.blockedBy}`);

    const operatorId = options.operatorId || null;
    const at = options.at || null;
    const event = { batchId: sheet.batchId, action, operatorId, at, payload };
    const bags = options.bolsas || [];

    let bagUpdates = [];
    let batchPatch = {};
    let transition = null;
    let followUps = [];

    // Recalcula activas/aisladas simulando las actualizaciones sobre `bags`,
    // sin mutar nada: el mismo criterio que usa buildBatchSheet para bagsActive.
    const recalcCounts = updates => {
      const updated = bags.map(b => {
        const u = updates.find(x => x.bagId === b.id);
        return u ? Object.assign({}, b, u.fields) : b;
      });
      return {
        bagsActive: updated.filter(b => !['descartada', 'contaminada', 'aislada'].includes(b.estado)).length,
        bagsIsolated: updated.filter(b => b.estado === 'aislada').length,
      };
    };

    // Terminal de FRACASO para un lote descartado: 'discarded' si la máquina
    // de estados lo ofrece desde aquí, si no 'failed' (p.ej. incubation sólo
    // llega a 'failed'). Nunca 'closed': es el cierre exitoso, y desde
    // fructificación/descanso es el primer terminal de la lista, así que un
    // lote descartado por contaminación entraba a la calibración como completado.
    const DISCARD_TERMINALS = ['discarded', 'failed'];
    const discardTerminalTransition = () => {
      if (!workflow) return null;
      const targets = workflow.DEFAULT_TRANSITIONS[sheet.state] || [];
      return DISCARD_TERMINALS.find(t => targets.includes(t)) || null;
    };

    const explicitAdvanceTransition = () => {
      const target = payload.targetState || null;
      if (!workflow || !target) return null;
      return workflow.canTransition(sheet.state, target) ? target : null;
    };

    const firstValidAdvanceTransition = () => {
      if (!workflow) return null;
      const target = (workflow.DEFAULT_TRANSITIONS[sheet.state] || [])[0] || null;
      return target && workflow.canTransition(sheet.state, target) ? target : null;
    };

    if (action === 'contamination') {
      const decision = payload.decision;
      const bagIds = payload.bagIds || [];
      const DECISION_REASONS = {
        aislar: 'se decidió aislar las bolsas afectadas',
        descartar_bolsa: 'se decidió descartar las bolsas afectadas',
        descartar_lote: 'se decidió descartar el lote completo',
        observar: 'se decidió observar en dudosa',
      };
      if (decision === 'aislar') {
        bagUpdates = bagIds.map(bagId => ({ bagId, fields: { estado: BAG_STATES.aislada } }));
      } else if (decision === 'descartar_bolsa') {
        bagUpdates = bagIds.map(bagId => ({ bagId, fields: { estado: BAG_STATES.contaminada } }));
      } else if (decision === 'descartar_lote') {
        // Las bolsas afectadas (bagIds) quedan contaminadas, como en
        // descartar_bolsa, y las ya contaminadas no se tocan; el resto se
        // descarta. Reescribirlas todas como descartada dejaba el % de
        // contaminación del lote en 0 justo en los lotes que fallaron por eso.
        const affected = new Set(bagIds);
        bagUpdates = bags
          .filter(b => b.estado !== BAG_STATES.descartada && b.estado !== BAG_STATES.contaminada)
          .map(b => ({
            bagId: b.id,
            fields: { estado: affected.has(b.id) ? BAG_STATES.contaminada : BAG_STATES.descartada },
          }));
        transition = discardTerminalTransition();
      } else if (decision === 'observar') {
        bagUpdates = bagIds.map(bagId => ({ bagId, fields: { estado: BAG_STATES.dudosa } }));
      }
      batchPatch = recalcCounts(bagUpdates);
      followUps = [{
        type: 'reinspection',
        offsetDays: 3,
        priority: 'high',
        reason: `Reinspección tras contaminación: ${DECISION_REASONS[decision] || `decisión "${decision}"`}`,
        // 'incident' es el vocabulario de task-engine.js para seguimiento nacido
        // de un incidente de campo; `ref` traza al lote que originó la contaminación.
        generatedBy: { source: 'incident', ref: sheet.batchId },
      }];
    } else if (action === 'colonization') {
      const pct = Number(payload.porcentaje);
      if (pct >= 100) {
        transition = firstValidAdvanceTransition();
      } else {
        followUps = [{
          type: 'colonization_check', offsetDays: 7, priority: 'normal',
          reason: 'Seguimiento de colonización a 7 días',
          generatedBy: { source: 'operator', ref: sheet.batchId },
        }];
      }
    } else if (action === 'harvest') {
      followUps = [{
        type: 'harvest', offsetDays: 7, priority: 'normal',
        reason: 'Siguiente flush estimado a 7 días',
        generatedBy: { source: 'operator', ref: sheet.batchId },
      }];
    } else if (action === 'move') {
      batchPatch = { sala: payload.salaDestinoId };
    } else if (action === 'advance_stage') {
      // `firstValidAdvanceTransition` sólo propone el primer destino de la
      // máquina de estados, que desde fructificación es 'resting'. Cuando hay
      // varios destinos válidos (fructificación → descanso o cerrado,
      // incubación → maduración, inducción o fructificación) la captura puede
      // declarar cuál con `payload.targetState`; si no es válido se ignora y
      // manda el destino por defecto.
      transition = explicitAdvanceTransition() || firstValidAdvanceTransition();
    } else if (ACTION_CATALOG[action] && ACTION_CATALOG[action].transitionsTo) {
      // Comportamiento por defecto: cualquier acción del catálogo que declare
      // `transitionsTo` (prepare_mix, start_thermal_treatment,
      // complete_thermal_treatment, inoculate, discard, …) propone esa
      // transición. No se revalida aquí la máquina de estados: applyConsequences
      // ya la valida contra workflow.canTransition, el mismo criterio que usa
      // applyAction — no se duplica esa lógica.
      transition = ACTION_CATALOG[action].transitionsTo;
    }
    // inspection, photo, note, report_problem, etc.: sólo el evento.

    const completes = payload.taskIds ? [...payload.taskIds] : (payload.taskId ? [payload.taskId] : []);

    return Object.freeze({ event, bagUpdates, batchPatch, transition, followUps, completes });
  };

  /**
   * Aplica las consecuencias declaradas por `actionConsequences`: encadena el
   * evento con `appendBatchEvent` y, si hay transición, la valida y encadena
   * como `batch_state_transition` — el mismo criterio que `applyAction`. Sigue
   * siendo puro: no persiste nada, sólo devuelve lo que la UI debe guardar.
   *
   * @param {object} sheet Ficha construida por buildBatchSheet
   * @param {object} consequences Objeto devuelto por actionConsequences
   * @param {object} [options] { log } Historial existente
   * @returns {{log:Array<object>, state:string, bagUpdates:Array, batchPatch:object, followUps:Array}}
   */
  const applyConsequences = (sheet, consequences, { log = [] } = {}) => {
    const workflow = workflowRef();
    let nextLog = appendBatchEvent(log, consequences.event);
    let state = sheet.state;

    if (consequences.transition) {
      if (!workflow || !workflow.canTransition(sheet.state, consequences.transition)) {
        throw new Error(`Transición inválida de "${sheet.state}" a "${consequences.transition}"`);
      }
      const transition = workflow.transitionEvent({
        batchId: sheet.batchId, from: sheet.state, to: consequences.transition,
        operatorId: consequences.event.operatorId, at: consequences.event.at || undefined,
        reason: (consequences.event.payload && consequences.event.payload.motivo) || null,
      });
      state = consequences.transition;
      nextLog = appendBatchEvent(nextLog, {
        batchId: sheet.batchId, action: 'advance_stage', type: 'batch_state_transition',
        operatorId: consequences.event.operatorId, at: transition.at,
        payload: { from: transition.from, to: transition.to, reason: transition.reason },
      });
    }

    return {
      log: nextLog,
      state,
      bagUpdates: consequences.bagUpdates,
      batchPatch: consequences.batchPatch,
      followUps: consequences.followUps,
    };
  };

  const api = {
    CONFIG_CRATES,
    emptyResolution,
    LEGACY_STATE_ALIASES,
    BAG_STATES,
    BAG_STATE_LABELS,
    STATE_LABELS,
    ACTION_CATALOG,
    ACTION_PRIORITY,
    MAX_CONTEXTUAL_ACTIONS,
    normalizeLifecycleState,
    LEGACY_ESTADO_BY_STATE,
    legacyEstadoFor,
    stateLabel,
    resolveScan,
    buildBatchSheet,
    contextualActions,
    appendBatchEvent,
    verifyEventChain,
    contaminationEvent,
    applyAction,
    actionConsequences,
    applyConsequences,
    batchScoreboard,
    CULTIVO_EVENT_TIPOS,
    buildCultivoEvento,
  };

  if (isNode) module.exports = api;
  if (typeof globalThis !== 'undefined') globalThis.SetasBatchSheet = api;
})();
