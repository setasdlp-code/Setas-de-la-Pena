'use strict';

(function () {
  const schema = 'setas.bolsa-trace.v1';
  const bagTypes = ['tanda', 'carga', 'inoculacion', 'correccion', 'posicion', 'pardeamiento'];
  const fields = {
    tanda: ['fecha', 'pelletsKg', 'salvadoKg', 'calG', 'aguaKg', 'ph', 'metodoPh', 'nota'],
    carga: ['fecha', 'presion', 'mantenimientoMin', 'indicador', 'desvio', 'configId', 'codigo'],
    inoculacion: ['fecha', 'spawnLotId'],
    correccion: ['field', 'targetId', 'reason', 'previousIds'],
    posicion: ['posicion'],
    pardeamiento: ['fecha', 'observacion'],
    liberacion: ['cargaId', 'decision', 'fecha', 'nota'],
    sala: ['salaId', 'fecha', 'aireMin', 'aireMax', 'inkbird', 'nucleo', 'releAlarma', 'observacion', 'accion'],
  };
  const numeric = new Set(['pelletsKg', 'salvadoKg', 'calG', 'aguaKg', 'ph', 'presion',
    'mantenimientoMin', 'aireMin', 'aireMax', 'inkbird', 'nucleo']);
  const text = value => typeof value === 'string' ? value.trim() : '';
  const dateOnly = /^(\d{4}-\d{2}-\d{2})$/;
  const validDate = value => dateOnly.test(value) && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString().startsWith(value);
  const validDatetime = value => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)
    && validDate(value.slice(0, 10)) && Number.isFinite(Date.parse(value));

  function cargaCode(loteCodigo, fecha, uuid) {
    const day = String(fecha).slice(0, 10).replace(/-/g, '');
    const time = String(fecha).slice(11, 16).replace(':', '');
    return `${loteCodigo}-C${day}-${time}-${String(uuid).replace(/-/g, '').slice(0, 4).toUpperCase()}`;
  }

  function makeEvent({ type, bagIds = [], actor, at = new Date().toISOString(), data = {}, loteCodigo, id }) {
    if (!Object.hasOwn(fields, type)) throw new Error('Tipo de registro desconocido.');
    if (!text(actor?.uid) || !text(actor?.name)) throw new Error('Se requiere identificar a quien registra.');
    if (!validDatetime(at)) throw new Error('Fecha y hora de registro inválidas.');
    const ids = Array.from(new Set(bagIds.map(text).filter(Boolean)));
    if (bagTypes.includes(type) && !ids.length) throw new Error('Selecciona al menos una bolsa.');
    if (ids.length > 100 || (!bagTypes.includes(type) && ids.length)) throw new Error('Selección de bolsas inválida.');
    const payload = {};
    for (const key of fields[type]) {
      const value = data[key];
      if (value == null || (typeof value === 'string' && !value.trim())) continue;
      if (numeric.has(key)) {
        const number = Number(value);
        if ((typeof value !== 'string' && typeof value !== 'number') || !Number.isFinite(number)) {
          throw new Error('La medición debe ser numérica.');
        }
        payload[key] = number;
      } else {
        if (!text(value) || text(value).length > 2000) throw new Error('Texto de captura inválido.');
        payload[key] = text(value);
      }
    }
    if (['tanda', 'inoculacion', 'pardeamiento', 'liberacion'].includes(type) && !validDate(payload.fecha || '')) {
      throw new Error('Indica una fecha real válida.');
    }
    if (['carga', 'sala'].includes(type) && !validDatetime(payload.fecha || '')) {
      throw new Error('Indica la fecha y hora reales.');
    }
    if (type === 'pardeamiento' && !payload.observacion) throw new Error('Escribe la observación de pardeamiento.');
    if (type === 'sala' && !payload.salaId) throw new Error('Indica la incubadora.');
    if (type === 'correccion' && (!['tandaId', 'cargaId'].includes(payload.field) || !payload.targetId || !payload.reason)) {
      throw new Error('Indica la tanda o carga registrada y el motivo de corrección.');
    }
    if (type === 'liberacion' && (!payload.cargaId || !payload.nota || !['liberada', 'rechazada'].includes(payload.decision))) {
      throw new Error('Indica la carga y registra la decisión humana.');
    }
    const eventId = text(id) || globalThis.crypto.randomUUID();
    if (type === 'carga') {
      if (!text(loteCodigo)) throw new Error('Se requiere el código del lote para registrar la carga.');
      payload.codigo = cargaCode(text(loteCodigo), payload.fecha, eventId);
    }
    // La identidad no depende de la hora ni de un contador compartido.
    return {
      schema, id: eventId, type, bagIds: ids,
      actor: { uid: text(actor.uid), name: text(actor.name) },
      at: new Date(at).toISOString(), data: payload,
    };
  }

  function mergeEvents(local = [], remote = []) {
    const records = new Map();
    for (const event of [...(local || []), ...(remote || [])]) {
      if (event?.schema === schema && event.id) records.set(event.id, event);
    }
    return Array.from(records.values()).sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  }

  function project(lote, bolsas = []) {
    const bags = bolsas.map(bag => ({ ...bag, pardeamiento: Array.isArray(bag.pardeamiento) ? [...bag.pardeamiento] : [] }));
    const byId = new Map(bags.map(bag => [bag.id, bag]));
    const tandas = new Map((lote?.tandas || []).map(record => [record.id, { ...record }]));
    const cargas = new Map((lote?.cargas || []).map(record => [record.id, { ...record, liberacion: null, estadoLiberacion: 'pendiente' }]));
    const events = mergeEvents(lote?.traceEvents);
    for (const { id, type, at, actor, data, bagIds } of events) {
      const record = { ...data, id, at, actor, bagIds };
      if (type === 'tanda') tandas.set(id, { ...record, codigo: `T${String(tandas.size + 1).padStart(2, '0')}` });
      if (type === 'carga') {
        const codigo = data.codigo || null;
        cargas.set(id, { ...record, codigo, ...(codigo ? {} : { codigoNoRegistrado: true }), liberacion: null, estadoLiberacion: 'pendiente' });
      }
    }

    // La carga de cada bolsa se deriva de todas las reclamaciones y correcciones,
    // sin depender del orden en que se sincronizaron los eventos.
    const claims = new Map();
    const fixes = new Map();
    for (const { id, type, data, bagIds } of events) {
      for (const bagId of bagIds) {
        if (type === 'carga') {
          if (!claims.has(bagId)) claims.set(bagId, new Set());
          claims.get(bagId).add(id);
        }
        if (type === 'correccion' && data.field === 'cargaId' && cargas.has(data.targetId)) {
          if (!fixes.has(bagId)) fixes.set(bagId, []);
          fixes.get(bagId).push(data); // events ya viene ordenado por at, id
        }
      }
    }
    for (const bag of bags) {
      const mine = claims.get(bag.id) || new Set();
      bag.cargaConflicto = null;
      const fix = (fixes.get(bag.id) || []).filter(data => {
        const covered = new Set([data.targetId, ...String(data.previousIds || '').split(',').map(text).filter(Boolean)]);
        return [...mine].every(claim => covered.has(claim));
      }).pop();
      if (fix) bag.cargaId = fix.targetId;
      else if (mine.size === 1) bag.cargaId = [...mine][0];
      else if (mine.size > 1) { bag.cargaId = null; bag.cargaConflicto = [...mine].sort(); }
    }

    const history = events.map(event => {
      const { id, type, data, bagIds, actor, at } = event;
      const changes = [];
      const conflicts = [];
      const setField = (bag, field, after, captureOnce = false) => {
        const before = bag[field] ?? null;
        if (before === after) return;
        if (captureOnce && before !== null && before !== '') {
          conflicts.push({ bagId: bag.id, field, previous: before, attempted: after });
          return;
        }
        bag[field] = after;
        changes.push({ bagId: bag.id, field, before, after });
      };
      if (type === 'liberacion') {
        const carga = cargas.get(data.cargaId);
        if (carga) {
          carga.liberacion = { ...data, actor, at };
          carga.estadoLiberacion = data.decision;
        }
      }
      for (const bagId of bagIds) {
        const bag = byId.get(bagId);
        if (!bag) continue;
        if (type === 'tanda') setField(bag, 'tandaId', id, true);
        if (type === 'inoculacion') {
          setField(bag, 'inoculadaEn', data.fecha, true);
          if (bag.inoculadaEn === data.fecha && data.spawnLotId) setField(bag, 'spawnLotId', data.spawnLotId, true);
        }
        if (type === 'posicion') setField(bag, 'posicion', data.posicion || '');
        if (type === 'pardeamiento') bag.pardeamiento.push({ fecha: data.fecha, observacion: data.observacion, actor, at });
        if (type === 'correccion' && data.field === 'cargaId') {
          if (!cargas.has(data.targetId)) {
            conflicts.push({ bagId, field: 'cargaId', previous: bag.cargaId, attempted: data.targetId });
          }
          continue;
        }
        if (type === 'correccion') {
          const targets = data.field === 'tandaId' ? tandas : cargas;
          if (targets.has(data.targetId) && targets.has(bag[data.field])) {
            setField(bag, data.field, data.targetId);
          } else {
            conflicts.push({ bagId, field: data.field, previous: bag[data.field] || null, attempted: data.targetId });
          }
        }
      }
      return { ...event, changes, conflicts };
    });

    const lots = new Map();
    for (const bag of bags) {
      bag.cargaId ??= null;
      bag.estadoLiberacion = bag.cargaConflicto ? 'conflicto' : (cargas.get(bag.cargaId)?.estadoLiberacion ?? null);
      if (!validDate(bag.inoculadaEn || '')) continue;
      // El lote operativo por fecha se identifica sin cambiar el id físico
      // de la bolsa, su código QR ni el lote ancla de Bitácora.
      const fecha = bag.inoculadaEn;
      const id = `${lote.id}:${fecha}`;
      bag.loteInoculacionId = id;
      if (!lots.has(id)) lots.set(id, { id, programaId: lote.id, fecha, bagIds: [] });
      lots.get(id).bagIds.push(bag.id);
    }
    return {
      bags, tandas: [...tandas.values()], cargas: [...cargas.values()],
      history: history.sort((a, b) => (b.data.fecha || b.at).localeCompare(a.data.fecha || a.at) || b.id.localeCompare(a.id)),
      lots: [...lots.values()].sort((a, b) => a.fecha.localeCompare(b.fecha)),
    };
  }

  function inoculationStatus(lote, bolsas) {
    const { bags } = project(lote, bolsas);
    const active = bags.filter(bag => !["descartada", "contaminada"].includes(bag.estado));
    const activeIds = active.map(bag => bag.id);
    const inoculatedIds = active.filter(bag => bag.inoculadaEn).map(bag => bag.id);
    const pendingIds = active.filter(bag => !bag.inoculadaEn).map(bag => bag.id);
    return { activeIds, inoculatedIds, pendingIds, complete: activeIds.length > 0 && pendingIds.length === 0 };
  }

  function roomLogs(records = [], salaId) {
    return mergeEvents(records).filter(event => event.type === 'sala' && event.data.salaId === salaId)
      .sort((a, b) => b.data.fecha.localeCompare(a.data.fecha) || b.at.localeCompare(a.at));
  }

  // Bolsas que se añaden a un lote ya creado (lotes antiguos o importados sin
  // bolsas). La numeración continúa desde la mayor existente; nunca reutiliza
  // un código ya emitido.
  function buildAdditionalBolsas(lote, existing = [], count, pesoInicial, ts = Date.now()) {
    const n = Number(count);
    if (!Number.isInteger(n) || n < 1 || n > 500) throw Error('Indica un número entero de bolsas entre 1 y 500.');
    const own = existing.filter(b => b.loteId === lote.id);
    const start = own.reduce((max, b) => Math.max(max, Number(b.num) || 0), 0);
    const peso = pesoInicial === '' || pesoInicial == null ? null : Number(pesoInicial);
    return Array.from({ length: n }, (_, i) => {
      const num = start + i + 1;
      return { id: 'BOLSA_' + ts + '_' + (start + i), loteId: lote.id, codigo: `${lote.codigo}-B${String(num).padStart(2, '0')}`, num,
        estado: null, col25: null, col50: null, col100: null, pesoInicial: Number.isFinite(peso) ? peso : null,
        fechaDescarte: null, motivoDescarte: '', observaciones: '', foto: null };
    });
  }

  const api = { makeEvent, cargaCode, mergeEvents, project, roomLogs, inoculationStatus, buildAdditionalBolsas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else globalThis.SetasBolsaTrace = api;
}());
