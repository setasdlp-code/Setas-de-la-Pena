'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const taskEngine = require('./task-engine.js');

const NOW = Date.parse('2026-09-19T10:00:00-05:00');

test('createTask produce la forma canónica y congela la tarea', () => {
  const t = taskEngine.createTask({
    type: 'inspection',
    objectType: 'batch',
    objectId: 'LOTE_1',
    dueAt: '2026-09-20T10:00:00-05:00',
    priority: 'normal',
    reason: 'Inspección de rutina',
    generatedBy: { source: 'sop', ref: 'inoculated' },
  });
  assert.equal(t.type, 'inspection');
  assert.equal(t.objectType, 'batch');
  assert.equal(t.objectId, 'LOTE_1');
  assert.equal(t.status, 'pending');
  assert.equal(t.completedByEventId, null);
  assert.equal(t.generatedBy.source, 'sop');
  assert.ok(Object.isFrozen(t));
  assert.throws(() => { t.status = 'done'; });
});

// Regresión: GENERATED_BY_SOURCES debe incluir 'copiloto' (cultivation-copilot.js
// generaba tareas con generatedBy.source: 'perito' como workaround porque este
// catálogo no lo aceptaba; ver cultivation-copilot.test.js).
test('createTask acepta generatedBy.source "copiloto" (GENERATED_BY_SOURCES incluye al copiloto de cultivo)', () => {
  const t = taskEngine.createTask({
    type: 'inspection',
    objectType: 'batch',
    objectId: 'LOTE_COPILOTO',
    dueAt: '2026-09-20T10:00:00-05:00',
    priority: 'normal',
    reason: 'Sugerencia del copiloto de cultivo',
    generatedBy: { source: 'copiloto', ref: 'copiloto' },
  });
  assert.equal(t.generatedBy.source, 'copiloto');
});

test('createTask deriva un id determinista objectId-type-fecha', () => {
  const t = taskEngine.createTask({
    type: 'harvest',
    objectType: 'batch',
    objectId: 'LOTE_9',
    dueAt: '2026-09-22T10:00:00-05:00',
    priority: 'high',
    reason: 'Cosecha esperada',
  });
  assert.equal(t.id, 'LOTE_9-harvest-2026-09-22');
});

test('createTask valida cada campo obligatorio y lanza en español', () => {
  const base = { type: 'inspection', objectType: 'batch', objectId: 'L1', dueAt: '2026-09-20', priority: 'normal', reason: 'motivo' };
  assert.throws(() => taskEngine.createTask({ ...base, type: 'volar' }), /Tipo de tarea desconocido/);
  assert.throws(() => taskEngine.createTask({ ...base, objectType: 'nave' }), /objectType desconocido/);
  assert.throws(() => taskEngine.createTask({ ...base, objectId: null }), /objectId es requerido/);
  assert.throws(() => taskEngine.createTask({ ...base, dueAt: null }), /dueAt es requerido/);
  assert.throws(() => taskEngine.createTask({ ...base, dueAt: 'no-es-fecha' }), /dueAt no es una fecha parseable/);
  assert.throws(() => taskEngine.createTask({ ...base, priority: 'urgentisima' }), /priority desconocida/);
  assert.throws(() => taskEngine.createTask({ ...base, reason: '' }), /reason es requerido/);
  assert.throws(() => taskEngine.createTask({ ...base, generatedBy: { source: 'marciano' } }), /generatedBy.source desconocido/);
});

test('tasksFromTransition genera las tres tareas SOP de inoculación con los dueAt correctos', () => {
  const at = '2026-09-10T00:00:00-05:00';
  const tasks = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'inoculated', at, nowMs: NOW });
  assert.equal(tasks.length, 3);

  const insp7 = tasks.find(t => t.type === 'inspection' && t.reason.includes('D+7'));
  const insp14 = tasks.find(t => t.type === 'inspection' && t.reason.includes('D+14'));
  const col21 = tasks.find(t => t.type === 'colonization_check');

  assert.equal(insp7.dueAt, '2026-09-17T05:00:00.000Z');
  assert.equal(insp14.dueAt, '2026-09-24T05:00:00.000Z');
  assert.equal(col21.dueAt, '2026-10-01T05:00:00.000Z');
  assert.equal(col21.priority, 'high');
  assert.equal(col21.generatedBy.source, 'sop');
  assert.equal(col21.generatedBy.ref, 'inoculated');
});

test('un estado sin reglas SOP no genera tareas', () => {
  assert.deepEqual(taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'planned', at: NOW }), []);
  assert.deepEqual(taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'cooling', at: NOW }), []);
});

test('mergeTasks es idempotente: registrar dos veces la misma transición no duplica', () => {
  const at = '2026-09-10T00:00:00-05:00';
  const first = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'inoculated', at });
  const second = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'inoculated', at });
  const merged = taskEngine.mergeTasks(first, second);
  assert.equal(merged.length, 3);
});

test('mergeTasks no reabre una tarea ya done ni la pisa con una pending', () => {
  const at = '2026-09-10T00:00:00-05:00';
  const original = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'incubation', at });
  const done = taskEngine.completeTask(original, original[0].id, 'ev-1');
  const incoming = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'incubation', at });
  const merged = taskEngine.mergeTasks(done, incoming);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].status, 'done');
  assert.equal(merged[0].completedByEventId, 'ev-1');
});

test('mergeTasks conserva la pending existente en lugar de la nueva', () => {
  const at = '2026-09-10T00:00:00-05:00';
  const existing = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'resting', at });
  const incoming = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'resting', at });
  const merged = taskEngine.mergeTasks(existing, incoming);
  assert.equal(merged[0], existing[0]); // misma referencia: no se reemplazó
});

test('tasksFromFollowUps convierte intenciones de seguimiento en tareas', () => {
  const followUps = [
    { type: 'reinspection', offsetDays: 2, priority: 'high', reason: 'Recontaminación detectada', generatedBy: { source: 'incident', ref: 'inc-1' } },
  ];
  const tasks = taskEngine.tasksFromFollowUps(followUps, { objectId: 'LOTE_1', at: '2026-09-10T00:00:00-05:00' });
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].type, 'reinspection');
  assert.equal(tasks[0].objectType, 'batch');
  assert.equal(tasks[0].generatedBy.source, 'incident');
});

test('completeTask exige eventId y deja la trazabilidad completedByEventId', () => {
  const tasks = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'incubation', at: '2026-09-10' });
  assert.throws(() => taskEngine.completeTask(tasks, tasks[0].id, null), /eventId es requerido/);
  assert.throws(() => taskEngine.completeTask(tasks, 'no-existe', 'ev-1'), /Tarea no encontrada/);
  const next = taskEngine.completeTask(tasks, tasks[0].id, 'ev-42');
  assert.equal(next[0].status, 'done');
  assert.equal(next[0].completedByEventId, 'ev-42');
  assert.equal(tasks[0].status, 'pending'); // no muta el arreglo original
});

test('cancelTask marca cancelled y actualiza el motivo', () => {
  const tasks = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'incubation', at: '2026-09-10' });
  const next = taskEngine.cancelTask(tasks, tasks[0].id, 'Lote descartado');
  assert.equal(next[0].status, 'cancelled');
  assert.equal(next[0].reason, 'Lote descartado');
});

test('openTasksFor devuelve sólo pending del objeto, ordenadas por dueAt', () => {
  const tasks = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'inoculated', at: '2026-09-10' })
    .concat(taskEngine.tasksFromTransition({ batchId: 'LOTE_2', toState: 'inoculated', at: '2026-09-10' }));
  const abierto = taskEngine.openTasksFor(tasks, 'LOTE_1');
  assert.equal(abierto.length, 3);
  assert.ok(Date.parse(abierto[0].dueAt) <= Date.parse(abierto[1].dueAt));
  assert.ok(abierto.every(t => t.objectId === 'LOTE_1'));
});

test('buildTodayFromTasks: crítica antes que vencida, vencida antes que la de hoy, y resuelve what/where/why/action', () => {
  const index = {
    batches: { LOTE_1: { code: 'SHI-01', species: 'Shiitake', stateLabel: 'Incubación', room: 'sala_a' } },
    rooms: { sala_a: { name: 'Sala A' } },
  };
  const tasks = [
    taskEngine.createTask({
      type: 'inspection', objectType: 'batch', objectId: 'LOTE_1',
      dueAt: '2026-09-19T09:00:00-05:00', priority: 'normal', reason: 'Vencida ayer',
    }),
    taskEngine.createTask({
      type: 'harvest', objectType: 'batch', objectId: 'LOTE_1',
      dueAt: '2026-09-19T10:20:00-05:00', priority: 'normal', reason: 'Para hoy',
    }),
    taskEngine.createTask({
      type: 'colonization_check', objectType: 'batch', objectId: 'LOTE_1',
      dueAt: '2026-09-25T10:00:00-05:00', priority: 'critical', reason: 'Colonización crítica',
    }),
  ];
  const rows = taskEngine.buildTodayFromTasks(tasks, index, NOW);
  assert.equal(rows[0].priority, 'critical');
  assert.equal(rows[1].bucket, 'overdue');
  assert.equal(rows[2].bucket, 'now');

  const overdueRow = rows.find(r => r.bucket === 'overdue');
  assert.equal(overdueRow.what, 'Inspeccionar');
  assert.equal(overdueRow.where, 'SHI-01 · Sala A');
  assert.match(overdueRow.why, /Vencida ayer/);
  assert.match(overdueRow.why, /vencida/);
  assert.equal(overdueRow.action, 'Registrar inspección');
});

test('buildTodayFromTasks no rompe con un lote que no está en el index', () => {
  const tasks = [
    taskEngine.createTask({
      type: 'inspection', objectType: 'batch', objectId: 'LOTE_FANTASMA',
      dueAt: '2026-09-19T09:00:00-05:00', priority: 'normal', reason: 'Sin lote en el index',
    }),
  ];
  const rows = taskEngine.buildTodayFromTasks(tasks, { batches: {}, rooms: {} }, NOW);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].where, 'LOTE_FANTASMA');
});

test('buildTodayFromTasks sólo incluye tareas pending', () => {
  let tasks = taskEngine.tasksFromTransition({ batchId: 'LOTE_1', toState: 'incubation', at: '2026-09-10' });
  tasks = taskEngine.completeTask(tasks, tasks[0].id, 'ev-1');
  const rows = taskEngine.buildTodayFromTasks(tasks, { batches: {}, rooms: {} }, NOW);
  assert.equal(rows.length, 0);
});

test('taskStats cuenta correctamente total/pending/done/cancelled/overdue/dueToday', () => {
  let tasks = [
    taskEngine.createTask({
      type: 'inspection', objectType: 'batch', objectId: 'LOTE_1',
      dueAt: '2026-09-17T09:00:00-05:00', priority: 'normal', reason: 'Vencida',
    }),
    taskEngine.createTask({
      type: 'harvest', objectType: 'batch', objectId: 'LOTE_1',
      dueAt: '2026-09-19T14:00:00-05:00', priority: 'high', reason: 'Hoy',
    }),
    taskEngine.createTask({
      type: 'colonization_check', objectType: 'batch', objectId: 'LOTE_2',
      dueAt: '2026-09-25T10:00:00-05:00', priority: 'normal', reason: 'Futura',
    }),
  ];
  tasks = taskEngine.completeTask(tasks, tasks[2].id, 'ev-9');
  const stats = taskEngine.taskStats(tasks, NOW);
  assert.equal(stats.total, 3);
  assert.equal(stats.pending, 2);
  assert.equal(stats.done, 1);
  assert.equal(stats.cancelled, 0);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.dueToday, 1);
});

// --- Regresión BUG B: un generatedBy con forma inválida (p.ej. string plano) debe
// lanzar un error claro en español, no fallar de forma opaca vía createTask. ---
test('tasksFromFollowUps rechaza un generatedBy con forma inválida (string plano)', () => {
  assert.throws(
    () => taskEngine.tasksFromFollowUps(
      [{ type: 'reinspection', offsetDays: 3, reason: 'x', generatedBy: 'contamination' }],
      { objectId: 'LOTE_X', at: '2026-09-16T00:00:00Z' }
    ),
    /followUp\.generatedBy inválido.*\{source, ref\}/
  );
});

test('tasksFromFollowUps acepta generatedBy {source, ref} válido tal cual, sin normalizar', () => {
  const tasks = taskEngine.tasksFromFollowUps(
    [{ type: 'reinspection', offsetDays: 3, reason: 'x', generatedBy: { source: 'incident', ref: 'LOTE_X' } }],
    { objectId: 'LOTE_X', at: '2026-09-16T00:00:00Z' }
  );
  assert.equal(tasks.length, 1);
  assert.deepEqual(tasks[0].generatedBy, { source: 'incident', ref: 'LOTE_X' });
});

test('fulfilledTaskIds cierra lo que ya tocaba hoy en Tenjo; includeFuture añade lo futuro', () => {
  const T = require('./task-engine.js');
  const tarea = (type, dueAt, objectId = 'L') => T.createTask({ type, objectType: 'batch', objectId, dueAt, reason: 'x' });
  // 02:00 UTC del 31 todavía es el 30 en Tenjo.
  const tasks = [tarea('inspection', '2026-12-29T12:00:00Z'), tarea('inspection', '2026-12-31T02:00:00Z'), tarea('inspection', '2027-01-06T12:00:00Z'), tarea('harvest', '2026-12-29T12:00:00Z'), tarea('inspection', '2026-12-28T12:00:00Z', 'otro')];
  const opts = { objectId: 'L', types: ['inspection'], atMs: Date.parse('2026-12-30T15:00:00Z') };
  assert.deepEqual(T.fulfilledTaskIds(tasks, opts), [tasks[0].id, tasks[1].id]);
  assert.equal(T.fulfilledTaskIds(tasks, { ...opts, includeFuture: true }).length, 3);
  assert.deepEqual(T.fulfilledTaskIds(T.completeTask(tasks, tasks[0].id, 'ev'), opts), [tasks[1].id]);
});
test('cancelForInactiveBatches cancela solo lo pendiente de lotes que ya no están activos', () => {
  const T = require('./task-engine.js');
  const base = { dueAt: '2026-12-30T12:00:00Z', reason: 'motivo' };
  const tasks = [T.createTask({ ...base, type: 'harvest', objectType: 'batch', objectId: 'A' }), T.createTask({ ...base, type: 'harvest', objectType: 'batch', objectId: 'B' }), T.createTask({ ...base, type: 'cleaning', objectType: 'room', objectId: 'sala' })];
  const r = T.cancelForInactiveBatches(tasks, ['A']);
  assert.deepEqual(r.map(t => t.status), ['pending', 'cancelled', 'pending']);
  assert.equal(r[1].reason, 'motivo');
  assert.equal(T.cancelForInactiveBatches(r, ['A']), r);
});

const EV = (id, action, at, payload = {}) => ({ id, action, type: 'batch_event', at, payload });
const loteT = (state, events = [], extra = {}) => ({ id: 'L', state, events, createdAt: '2026-12-01T15:00:00.000Z', inoculatedOn: '2026-12-01', ...extra });

test('reconcileTasks crea las tareas de un lote de otro equipo aunque ya haya tareas de otros lotes', () => {
  const T = taskEngine;
  const otras = T.tasksFromTransition({ batchId: 'OTRO', toState: 'incubation', at: '2026-12-01T15:00:00Z' });
  const lotes = [{ id: 'OTRO', state: 'incubation', events: [] }, loteT('inoculated')];
  const r = T.reconcileTasks(otras, { lotes });
  assert.equal(r.filter(t => t.objectId === 'L').length, 3);
  assert.equal(T.reconcileTasks(r, { lotes }), r, 'sin cambios devuelve el mismo arreglo');
});

test('reconcileTasks al avanzar crea las tareas de la etapa nueva una sola vez y cierra la verificación de colonización', () => {
  const T = taskEngine;
  const antes = T.reconcileTasks([], { lotes: [loteT('inoculated')] });
  const lotes = [loteT('fruiting', [EV('e1', 'advance_stage', '2026-12-15T15:00:00Z', { to: 'fruiting' })])];
  const r = T.reconcileTasks(antes, { lotes });
  const col = r.find(t => t.type === 'colonization_check');
  assert.deepEqual([col.status, col.completedByEventId], ['done', 'e1']);
  assert.equal(r.filter(t => t.generatedBy.ref === 'fruiting').length, 2);
  assert.equal(T.reconcileTasks(r, { lotes }), r);
  // El equipo que hizo el cambio pudo crearlas segundos después: no se duplican.
  const local = T.mergeTasks(antes, T.tasksFromTransition({ batchId: 'L', toState: 'fruiting', at: '2026-12-15T15:00:05Z' }));
  assert.equal(T.reconcileTasks(local, { lotes }).length, local.length);
});

test('reconcileTasks cierra con registros de otro equipo y respeta la etapa', () => {
  const T = taskEngine;
  const lotes = [loteT('fruiting', [
    EV('e0', 'inspection', '2026-12-14T15:00:00Z', { observacion: 'antes' }),
    EV('e1', 'advance_stage', '2026-12-15T15:00:00Z', { to: 'fruiting' }),
    EV('e2', 'inspection', '2026-12-16T15:00:00Z', { observacion: 'Riego y humedad verificados' }),
  ])];
  const viejas = [{ id: 'c0', loteId: 'L', createdAt: '2026-12-02T15:00:00Z' }];
  const estado = r => Object.fromEntries(r.map(t => [t.type, t.status]));
  assert.deepEqual(estado(T.reconcileTasks([], { lotes, cosechas: viejas })), { harvest: 'pending', inspection: 'pending' });
  lotes[0].events.push(EV('e3', 'inspection', '2026-12-16T18:00:00Z', { observacion: 'sin olores' }));
  const r = T.reconcileTasks([], { lotes, cosechas: [...viejas, { id: 'c1', loteId: 'L', createdAt: '2026-12-17T15:00:00Z' }] });
  assert.deepEqual(r.map(t => [t.type, t.completedByEventId]), [['harvest', 'c1'], ['inspection', 'e3']]);
});

test('reconcileTasks sin fecha de etapa no agrega tareas a un lote que ya tiene, y no duplica ids', () => {
  const T = taskEngine;
  const [a] = T.tasksFromFollowUps([{ type: 'inspection', reason: 'manual', offsetDays: 1 }], { objectId: 'L', at: '2026-12-15T15:00:00Z' });
  const sinFecha = [a];
  assert.equal(T.reconcileTasks(sinFecha, { lotes: [loteT('fruiting')] }), sinFecha);
  assert.equal(T.reconcileTasks(sinFecha, { lotes: [] })[0].status, 'cancelled');
});

const INC = (at, decision = 'isolate_bags') => ({ type: 'contamination_incident', batchId: 'L', pathogenName: 'Moho Verde', decision, at });
const reins = r => r.filter(t => t.type === 'reinspection');

test('reconcileTasks programa la reinspección a 3 días de un incidente, igual en cualquier equipo', () => {
  const T = taskEngine;
  const lotes = [loteT('quarantine', [INC('2026-12-10T15:00:00Z', 'quarantine')])];
  const r = T.reconcileTasks([], { lotes });
  assert.equal(reins(r).length, 1);
  assert.deepEqual([reins(r)[0].dueAt, reins(r)[0].priority, reins(r)[0].status], ['2026-12-13T15:00:00.000Z', 'high', 'pending']);
  assert.match(reins(r)[0].reason, /Moho Verde.*cuarentena/);
  assert.equal(T.reconcileTasks(r, { lotes }), r);
  assert.deepEqual(reins(T.reconcileTasks([], { lotes })).map(t => t.id), reins(r).map(t => t.id));
  // Descartado el lote, la reinspección ya no aplica.
  assert.equal(reins(T.reconcileTasks(r, { lotes: [] }))[0].status, 'cancelled');
});

test('la reinspección la cumple una inspección en su fecha o un reporte posterior, no un riego ni una revisión del mismo día', () => {
  const T = taskEngine;
  const con = (...evs) => reins(T.reconcileTasks([], { lotes: [loteT('fruiting', [INC('2026-12-10T15:00:00Z'), ...evs])] })).map(t => t.status);
  assert.deepEqual(con(EV('a', 'inspection', '2026-12-10T18:00:00Z', { observacion: 'retiradas' })), ['pending']);
  assert.deepEqual(con(EV('a', 'inspection', '2026-12-13T18:00:00Z', { observacion: 'Riego y humedad verificados' })), ['pending']);
  assert.deepEqual(con(EV('a', 'inspection', '2026-12-13T18:00:00Z', { observacion: 'sin manchas' })), ['done']);
  assert.deepEqual(con(INC('2026-12-14T15:00:00Z')), ['done', 'pending']);
});

test('un diagnóstico por foto que deja la bolsa en duda también pide reinspección; una nota normal no', () => {
  const T = taskEngine;
  const nota = payload => reins(T.reconcileTasks([], { lotes: [loteT('fruiting', [EV('n', 'note', '2026-12-10T15:00:00Z', payload)])] })).length;
  assert.equal(nota({ nota: 'x', reinspeccion: true }), 1);
  assert.equal(nota({ nota: 'x' }), 0);
});
