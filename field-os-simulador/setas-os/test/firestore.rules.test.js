// Pruebas de las reglas de Firestore para public_lotes (ficha pública de
// trazabilidad). Requiere el emulador de Firestore corriendo:
//
//   npm run test:rules
//   (equivalente a: firebase emulators:exec --only firestore "mocha test/firestore.rules.test.js")
//
// O en dos terminales:
//   firebase emulators:start --only firestore
//   npm run test:rules:only   # asume el emulador ya corriendo en :8080
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require('@firebase/rules-unit-testing');
const { doc, setDoc, deleteDoc } = require('firebase/firestore');

const RULES_PATH = path.join(__dirname, '..', 'firebase', 'firestore.rules');
const PROJECT_ID = 'setas-os-rules-test';

// Las reglas exigen que la cuenta esté registrada en usuarios/{uid} (isMember):
// iniciar sesión no basta. Cada bloque registra aquí a sus operadores de prueba.
const OPERADORES = ['operador_1', 'operador_2', 'u1'];
const registrarOperadores = (testEnv) => testEnv.withSecurityRulesDisabled(async (ctx) => {
  for (const uid of OPERADORES) await setDoc(doc(ctx.firestore(), `usuarios/${uid}`), { rol: 'operario' });
});

const loteValido = {
  codigo: 'SDP-260904-SHI-R01',
  especie: 'Shiitake',
  especieCientifico: 'Lentinula edodes',
  fechaInoculacion: '2026-09-04',
  numBolsas: 12,
  estado: 'incubacion',
};

const cosechaValida = {
  fecha: '2026-09-20',
  pesoFresco: 850,
  calidad: 4,
  flush: 1,
};

describe('firestore.rules · public_lotes', function () {
  this.timeout(20000);
  let testEnv;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: fs.readFileSync(RULES_PATH, 'utf8'),
        host: '127.0.0.1',
        port: 8080,
      },
    });
  });

  after(async () => {
    if (testEnv) await testEnv.cleanup();
  });

  beforeEach(async () => {
    await registrarOperadores(testEnv);
  });

  afterEach(async () => {
    await testEnv.clearFirestore();
  });

  it('lectura pública: cualquiera (sin auth) puede leer un lote publicado', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido);
    });
    const anon = testEnv.unauthenticatedContext();
    const { getDoc } = require('firebase/firestore');
    const snap = await assertSucceeds(
      getDoc(doc(anon.firestore(), 'public_lotes/SDP-260904-SHI-R01')),
    );
    assert.equal(snap.data().especie, 'Shiitake');
  });

  it('un usuario autenticado normal (sin claim, sin rol admin) NO puede escribir en public_lotes', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertFails(
      setDoc(doc(operador.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
  });

  it('una cuenta sin autenticar tampoco puede escribir en public_lotes', async () => {
    const anon = testEnv.unauthenticatedContext();
    await assertFails(
      setDoc(doc(anon.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
  });

  it('el "sync service" (custom claim sync_service=true) SÍ puede escribir un documento válido', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertSucceeds(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
  });

  it('el "sync service" SÍ puede escribir una cosecha válida en la subcolección', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertSucceeds(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
    await assertSucceeds(
      setDoc(
        doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01/cosechas/COS_1'),
        cosechaValida,
      ),
    );
  });

  it('un usuario con rol admin (usuarios/{uid}.rol == "admin") también puede escribir', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'usuarios/admin_1'), { rol: 'admin' });
    });
    const admin = testEnv.authenticatedContext('admin_1', {});
    await assertSucceeds(
      setDoc(doc(admin.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
  });

  it('rechaza un documento que incluya un campo prohibido (costo), incluso desde el sync service', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertFails(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), {
        ...loteValido,
        costo: 12000,
      }),
    );
  });

  it('rechaza un documento con campo prohibido "recetaSnapshot"', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertFails(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), {
        ...loteValido,
        recetaSnapshot: { ingredientes: [] },
      }),
    );
  });

  it('rechaza numBolsas fuera de rango o no entero', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertFails(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), {
        ...loteValido,
        numBolsas: -1,
      }),
    );
    await assertFails(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), {
        ...loteValido,
        numBolsas: 3.5,
      }),
    );
  });

  it('rechaza calidad de cosecha fuera de 0..5', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertSucceeds(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
    await assertFails(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01/cosechas/COS_bad'), {
        ...cosechaValida,
        calidad: 99,
      }),
    );
  });

  it('el sync service puede borrar (delete) documentos públicos, un operador normal no', async () => {
    const syncSvc = testEnv.authenticatedContext('sync_bot', { sync_service: true });
    await assertSucceeds(
      setDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01'), loteValido),
    );
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertFails(
      deleteDoc(doc(operador.firestore(), 'public_lotes/SDP-260904-SHI-R01')),
    );
    await assertSucceeds(
      deleteDoc(doc(syncSvc.firestore(), 'public_lotes/SDP-260904-SHI-R01')),
    );
  });

  // DEC-030: dos lotes con el mismo código (dos equipos sin conexión) no se
  // pisan la ficha pública. ownerKey = public-trace-dto.computeOwnerKey(id).
  describe('ownerKey (dueño de la ficha)', () => {
    const OWNER_A = 'a'.repeat(32);
    const OWNER_B = 'b'.repeat(32);
    const RUTA = 'public_lotes/SDP-260904-SHI-R01';
    const sync = () => testEnv.authenticatedContext('sync_bot', { sync_service: true }).firestore();

    it('el dueño actualiza su ficha; otro lote con el mismo código no la pisa', async () => {
      await assertSucceeds(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_A }));
      await assertSucceeds(setDoc(doc(sync(), RUTA), { ...loteValido, estado: 'fructificacion', ownerKey: OWNER_A }, { merge: true }));
      await assertFails(setDoc(doc(sync(), RUTA), { ...loteValido, especie: 'Otro', ownerKey: OWNER_B }, { merge: true }));
      await assertFails(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_B }));
    });

    it('una escritura completa sin ownerKey no borra al dueño', async () => {
      await assertSucceeds(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_A }));
      await assertFails(setDoc(doc(sync(), RUTA), loteValido));
    });

    it('rechaza un ownerKey con formato inválido', async () => {
      await assertFails(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: 'BIT_1765832400000' }));
      await assertFails(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: 42 }));
    });

    it('una ficha anterior sin ownerKey la reclama la primera escritura con dueño', async () => {
      await testEnv.withSecurityRulesDisabled(async (ctx) => {
        await setDoc(doc(ctx.firestore(), RUTA), loteValido);
      });
      await assertSucceeds(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_A }, { merge: true }));
      await assertFails(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_B }, { merge: true }));
    });

    it('la cosecha tiene que llevar el ownerKey del lote dueño', async () => {
      await assertSucceeds(setDoc(doc(sync(), RUTA), { ...loteValido, ownerKey: OWNER_A }));
      await assertSucceeds(setDoc(doc(sync(), `${RUTA}/cosechas/COS_A`), { ...cosechaValida, ownerKey: OWNER_A }));
      await assertFails(setDoc(doc(sync(), `${RUTA}/cosechas/COS_B`), { ...cosechaValida, ownerKey: OWNER_B }));
      await assertFails(setDoc(doc(sync(), `${RUTA}/cosechas/COS_C`), cosechaValida));
      await assertFails(setDoc(doc(sync(), `${RUTA}/cosechas/COS_A`), { ...cosechaValida, pesoFresco: 1, ownerKey: OWNER_B }, { merge: true }));
    });
  });
});

describe('firestore.rules · eventos_cultivo', function () {
  this.timeout(20000);
  let testEnv;

  const eventoValido = (overrides = {}) => ({
    batchId: 'LOTE_1',
    bagId: null,
    tipo: 'riego',
    operatorId: 'operador_1',
    nota: '',
    at: '2026-09-11T09:00:00-05:00',
    source: 'qr_scan',
    ...overrides,
  });

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: fs.readFileSync(RULES_PATH, 'utf8'),
        host: '127.0.0.1',
        port: 8080,
      },
    });
  });

  after(async () => {
    if (testEnv) await testEnv.cleanup();
  });

  beforeEach(async () => {
    await registrarOperadores(testEnv);
  });

  afterEach(async () => {
    await testEnv.clearFirestore();
  });

  it('un operador autenticado puede reportar un evento propio', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertSucceeds(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido()),
    );
  });

  it('una cuenta sin autenticar no puede reportar eventos', async () => {
    const anon = testEnv.unauthenticatedContext();
    await assertFails(
      setDoc(doc(anon.firestore(), 'eventos_cultivo/EVC_1'), eventoValido()),
    );
  });

  it('un operador no puede atribuir un evento a otro operador (operatorId debe ser el propio uid)', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertFails(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido({ operatorId: 'operador_2' })),
    );
  });

  it('rechaza un tipo de evento fuera del catálogo', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertFails(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido({ tipo: 'inventado' })),
    );
  });

  it('rechaza una nota más larga que el límite permitido', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertFails(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido({ nota: 'x'.repeat(2001) })),
    );
  });

  it('un evento reportado no se puede editar ni borrar, ni siquiera por su propio autor', async () => {
    const operador = testEnv.authenticatedContext('operador_1', {});
    await assertSucceeds(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido()),
    );
    await assertFails(
      setDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1'), eventoValido({ nota: 'corregido' })),
    );
    await assertFails(
      deleteDoc(doc(operador.firestore(), 'eventos_cultivo/EVC_1')),
    );
  });

  it('un usuario autenticado puede leer los eventos de cultivo', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'eventos_cultivo/EVC_1'), eventoValido());
    });
    const otro = testEnv.authenticatedContext('operador_2', {});
    const { getDoc } = require('firebase/firestore');
    await assertSucceeds(getDoc(doc(otro.firestore(), 'eventos_cultivo/EVC_1')));
  });
});

describe('firestore.rules · inventory_consumptions', function () {
  this.timeout(20000);
  let testEnv;
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules: fs.readFileSync(RULES_PATH, 'utf8'), host: '127.0.0.1', port: 8080 },
    });
  });
  after(async () => { await testEnv.cleanup(); });
  beforeEach(async () => { await testEnv.clearFirestore(); await registrarOperadores(testEnv); });

  const rec = { schema: 'setas.inventory-consumption.v1', opId: 'BIT_1', loteId: 'BIT_1', codigo: 'C', allocations: [], shortfalls: [], createdAt: 1 };

  it('un usuario autenticado crea el registro con opId == id del documento', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertSucceeds(setDoc(doc(db, 'inventory_consumptions/BIT_1'), rec));
  });
  it('rechaza opId distinto al id del documento', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(setDoc(doc(db, 'inventory_consumptions/OTRO'), rec));
  });
  it('rechaza loteId distinto al id del documento (identidad del consumo = loteId)', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(setDoc(doc(db, 'inventory_consumptions/BIT_1'), { ...rec, loteId: 'BIT_2' }));
  });
  it('rechaza sin autenticación', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, 'inventory_consumptions/BIT_1'), rec));
  });
  it('no permite actualizar ni borrar un registro existente', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), 'inventory_consumptions/BIT_1'), rec); });
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(setDoc(doc(db, 'inventory_consumptions/BIT_1'), { ...rec, codigo: 'X' }));
    await assertFails(deleteDoc(doc(db, 'inventory_consumptions/BIT_1')));
  });
});

describe('firestore.rules · bodega compartida (ADR-0009)', function () {
  this.timeout(20000);
  let testEnv;
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules: fs.readFileSync(RULES_PATH, 'utf8'), host: '127.0.0.1', port: 8080 },
    });
  });
  after(async () => { await testEnv.cleanup(); });
  beforeEach(async () => { await testEnv.clearFirestore(); await registrarOperadores(testEnv); });

  const asiento = { schema: 'setas.inventory-entry.v1', id: 'open_L1', kind: 'open', lotId: 'L1', at: '2026-10-06T10:00:00.000Z', deviceId: 'devA', kg: 10, fields: { ingredienteId: 'aserrin' } };

  it('un usuario autenticado crea un asiento con id == id del documento', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertSucceeds(setDoc(doc(db, 'inventario_asientos/open_L1'), asiento));
  });
  it('rechaza asientos con otro esquema, tipo o id', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(setDoc(doc(db, 'inventario_asientos/open_L1'), { ...asiento, schema: 'x' }));
    await assertFails(setDoc(doc(db, 'inventario_asientos/open_L1'), { ...asiento, kind: 'set' }));
    await assertFails(setDoc(doc(db, 'inventario_asientos/OTRO'), asiento));
  });
  it('un asiento existente no se modifica ni se borra', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), 'inventario_asientos/open_L1'), asiento); });
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(setDoc(doc(db, 'inventario_asientos/open_L1'), { ...asiento, kg: 99 }));
    await assertFails(deleteDoc(doc(db, 'inventario_asientos/open_L1')));
  });
  it('compras, proveedores, reservas y movimientos aceptan lápidas pero no delete', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    for (const c of ['inventario_compras', 'inventario_proveedores', 'inventario_reservas', 'inventario_movimientos']) {
      await assertSucceeds(setDoc(doc(db, `${c}/X1`), { id: 'X1' }));
      await assertSucceeds(setDoc(doc(db, `${c}/X1`), { deleted: true }, { merge: true }));
      await assertFails(deleteDoc(doc(db, `${c}/X1`)));
    }
  });
  it('una reserva no retrocede de estado', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertSucceeds(setDoc(doc(db, 'inventario_reservas/R1'), { id: 'R1', status: 'held' }));
    await assertSucceeds(setDoc(doc(db, 'inventario_reservas/R1'), { status: 'consumed' }, { merge: true }));
    await assertFails(setDoc(doc(db, 'inventario_reservas/R1'), { status: 'held' }, { merge: true }));
    await assertFails(setDoc(doc(db, 'inventario_reservas/R1'), { status: 'expired' }, { merge: true }));
    await assertSucceeds(setDoc(doc(db, 'inventario_reservas/R1'), { nota: 'x' }, { merge: true }));
  });
  it('sin autenticación no se lee ni se escribe', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(db, 'inventario_asientos/open_L1'), asiento));
    await assertFails(setDoc(doc(db, 'inventario_compras/X1'), { id: 'X1' }));
  });
});

describe('firestore.rules · ciclo de aprendizaje de producción', function () {
  this.timeout(20000);
  let testEnv;
  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules: fs.readFileSync(RULES_PATH, 'utf8'), host: '127.0.0.1', port: 8080 },
    });
  });
  after(async () => { await testEnv.cleanup(); });
  beforeEach(async () => { await testEnv.clearFirestore(); await registrarOperadores(testEnv); });

  it('un usuario autenticado guarda ciclos, evidencia y telemetría', async () => {
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertSucceeds(setDoc(doc(db, 'room_cycles/RC1'), { id: 'RC1', roomId: 'sala', state: 'active' }));
    await assertSucceeds(setDoc(doc(db, 'room_cycles/RC1'), { state: 'closed' }, { merge: true }));
    await assertSucceeds(setDoc(doc(db, 'cycle_evidence/RC1__BIT1'), { sourceId: 'RC1', batchId: 'BIT1' }));
    await assertSucceeds(setDoc(doc(db, 'telemetry_readings/r1'), { room_id: 'sala', metric: 'temperature_c' }));
  });
  it('ciclos y evidencia no se borran; sin sesión no se escribe', async () => {
    await testEnv.withSecurityRulesDisabled(async ctx => { await setDoc(doc(ctx.firestore(), 'room_cycles/RC1'), { id: 'RC1' }); });
    const db = testEnv.authenticatedContext('u1').firestore();
    await assertFails(deleteDoc(doc(db, 'room_cycles/RC1')));
    await assertFails(deleteDoc(doc(db, 'cycle_evidence/X')));
    const anon = testEnv.unauthenticatedContext().firestore();
    await assertFails(setDoc(doc(anon, 'room_cycles/RC2'), { id: 'RC2' }));
  });
});

describe('firestore.rules · trazabilidad por bolsa', function () {
  this.timeout(20000);
  let env;
  let lot;
  let member;
  let production;
  const { arrayUnion, serverTimestamp } = require('firebase/firestore');
  const { makeEvent } = require('../bolsa-trace.js');
  const capture = (type, uid, data, bagIds = []) => makeEvent({
    type, actor: { uid, name: uid }, bagIds, data, loteCodigo: loteValido.codigo,
  });

  const append = (ref, event) => setDoc(ref, {
    traceEvents: arrayUnion(event), traceEventIds: { [event.id]: true },
  }, { merge: true });

  before(async () => {
    env = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: { rules: fs.readFileSync(RULES_PATH, 'utf8'), host: '127.0.0.1', port: 8080 },
    });
    member = env.authenticatedContext('operador_1').firestore();
    production = env.authenticatedContext('u1').firestore();
  });

  beforeEach(async () => {
    await registrarOperadores(env);
    await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'usuarios/u1'), { rol: 'produccion' }));
    lot = doc(member, 'bitacora_lotes/programa-1');
    await assertSucceeds(setDoc(lot, { id: 'programa-1' }));
  });

  afterEach(async () => env.clearFirestore());
  after(async () => { if (env) await env.cleanup(); });

  it('anexa un evento propio, admite reintentos y preserva prefijo e identidad', async () => {
    const fecha = '2026-12-03';
    const tanda = capture('tanda', 'operador_1', { fecha, ph: 0 }, ['B07']);
    const ciclo = capture('carga', 'operador_1', { fecha: fecha + 'T08:00', presion: 0 }, ['B07']);
    await assertSucceeds(append(lot, tanda));
    await assertSucceeds(append(lot, tanda));
    await assertFails(setDoc(lot, { traceEvents: [ciclo, tanda], traceEventIds: { [ciclo.id]: true } }, { merge: true }));
    await assertFails(append(lot, { ...ciclo, actor: { uid: 'u1', name: 'u1' } }));
    await assertSucceeds(append(lot, ciclo));
    await assertFails(setDoc(lot, { traceEvents: [tanda] }, { merge: true }));
    await assertFails(append(lot, { ...ciclo, data: { ...ciclo.data, presion: 5 } }));
  });

  // La app añade `codigo` a cada carga y `previousIds` a las correcciones; las
  // reglas los rechazaron desde 2026-12-10 sin que ninguna prueba lo mostrara.
  it('acepta el código de la carga y los registros previos de una corrección, solo con texto', async () => {
    const carga = capture('carga', 'operador_1', { fecha: '2026-12-03T08:00' }, ['B07']);
    assert.match(carga.data.codigo, /^SDP-/);
    await assertFails(append(lot, { ...carga, data: { ...carga.data, codigo: '' } }));
    await assertFails(append(lot, { ...carga, data: { ...carga.data, otro: 'x' } }));
    await assertSucceeds(append(lot, carga));
    const correccion = capture('correccion', 'operador_1', {
      field: 'cargaId', targetId: carga.id, previousIds: 'carga-anterior', reason: 'Revisión de planilla',
    }, ['B07']);
    await assertFails(append(lot, { ...correccion, data: { ...correccion.data, previousIds: ['x'] } }));
    await assertSucceeds(append(lot, correccion));
  });

  it('exige un responsable autorizado y su fecha para una decisión nueva', async () => {
    const fecha = '2026-12-03';
    const ciclo = capture('carga', 'operador_1', { fecha: fecha + 'T08:00' }, ['B07']);
    await assertSucceeds(append(lot, ciclo));
    const data = { cargaId: ciclo.id, decision: 'liberada', fecha, nota: 'Evidencia revisada' };
    await assertFails(append(lot, capture('liberacion', 'operador_1', data)));
    const authLot = doc(production, 'bitacora_lotes/programa-1');
    const decision = capture('liberacion', 'u1', data);
    await assertFails(append(authLot, { ...decision, data: { ...data, fecha: '' } }));
    await assertSucceeds(append(authLot, decision));
    const inoculation = capture('inoculacion', 'operador_1', { fecha, spawnLotId: 'SP-1' }, ['B07']);
    await assertSucceeds(append(lot, inoculation));
  });

  it('mantiene el registro de una sala y permite reintentar la creación', async () => {
    const data = { salaId: 'INC-1', fecha: '2026-12-03T08:00', aireMin: 0 };
    const recording = capture('sala', 'operador_1', data);
    const ref = doc(member, 'registro_incubadora', recording.id);
    await assertSucceeds(setDoc(ref, { ...recording, syncedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(ref, { ...recording, syncedAt: serverTimestamp() }));
    await assertFails(setDoc(ref, { ...recording, data: { ...data, aireMin: 1 }, syncedAt: serverTimestamp() }));
  });
});
