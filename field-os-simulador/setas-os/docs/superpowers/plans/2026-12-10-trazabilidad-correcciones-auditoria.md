# Correcciones de trazabilidad por bolsa (auditoría 2026-12-10) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que la carga de cada bolsa se determine por asignación explícita con conflicto visible, que el código de carga nazca completo y no cambie, y que la inoculación del lote se cierre una sola vez al completar las bolsas activas.

**Architecture:** La proyección pura `bolsa-trace.js` pasa a ser independiente del orden de los eventos para la carga: varias reclamaciones producen un conflicto que solo una `correccion` resuelve. El código de carga se calcula en `makeEvent` y se guarda en el evento. Una función pura `inoculationStatus` decide el cierre; la transición `inoculate` usa un ID de evento determinista que el servidor ya deduplica, y el servidor registra quién la hizo para que un segundo celular se reconcilie.

**Tech Stack:** JS clásico (IIFE con `module.exports`/`globalThis`), React JSX empaquetado con `node build.js`, `node:test`, Playwright (`e2e/*.browser.cjs`), Cloud Functions + reglas Firestore.

**Spec:** `field-os-simulador/setas-os/docs/superpowers/specs/2026-12-03-trazabilidad-bolsa-piloto-design.md`, secciones «Adenda 2026-12-10» y «Precisiones de aprobación».

## Global Constraints

- Todo en `field-os-simulador/setas-os/`. Tras tocar `simulador-app.jsx` o `views/*.jsx`: `node build.js` (regenera `simulador-app.js` y `sw.js`; nunca editarlos a mano).
- El cliente nunca escribe `lifecycleState` ni `revision`.
- Vacío no es cero; no rellenar datos no medidos.
- Bolsa activa: `estado` distinto de `descartada` y `contaminada`.
- Formato de código: `<código de lote>-C<AAAAMMDD>-<HHMM>-<4 primeros caracteres hex del UUID en mayúscula>`, p. ej. `SDP-…-C20261212-0900-7F3A`. Fecha y hora tomadas de `data.fecha` (hora de pared de Tenjo, tal como la escribe el operario en `datetime-local`).
- ID de transición de cierre: `inoculate:<loteId>`.
- Copia fija: «Conflicto de carga · pendiente de resolver»; «código no registrado en la captura»; «n de N inoculadas».
- Pruebas: `npm run test:unit`; navegador con `export SETAS_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` y `node e2e/<archivo>.browser.cjs`.

## Review Focus

- **Corrección emitida antes de conocer una tercera reclamación** (llega por sincronización después): la bolsa vuelve a conflicto, no conserva la resolución → test en Task 1.
- **Evento de carga sin `data.fecha` válido o lote sin `codigo`**: `makeEvent` rechaza sin fecha; sin `codigo` de lote usa `lote.id` → test en Task 2.
- **Bolsa que pasa a `contaminada` después de inocular el resto**: el lote se cierra con las activas restantes; con todas descartadas no se cierra → test en Task 3.
- **Reintento del cierre desde el mismo celular con otra revisión local** (el lote ya se sincronizó a revisión 1): se reenvía el evento guardado, no se crea uno nuevo → test en Task 4.
- **Liberación registrada sobre una carga en conflicto**: la carga muestra «liberada» pero la bolsa muestra conflicto, nunca «Liberada» → test en Task 1.

---

### Task 1: Carga por asignación explícita y conflicto independiente del orden

**Files:**
- Modify: `bolsa-trace.js` (`fields.correccion`, `project`)
- Test: `bolsa-trace.test.js`

**Interfaces:**
- Produces: `project(lote, bolsas)` devuelve por bolsa `cargaId: string|null`, `cargaConflicto: string[]|null` (IDs de carga en conflicto, ordenados), `estadoLiberacion: 'pendiente'|'liberada'|'rechazada'|'conflicto'|null`. `fields.correccion = ['field','targetId','reason','previousIds']`, con `previousIds` = IDs separados por coma.
- Regla: `claims(bag)` = conjunto de IDs de eventos `carga` que incluyen la bolsa. Si `claims.size === 1`: `cargaId` = ese ID. Si `> 1`: se busca la `correccion` más reciente (por `at`, desempate `id`) con `field==='cargaId'` para esa bolsa cuyo `{targetId} ∪ previousIds ⊇ claims` y `targetId ∈ claims`; si existe, `cargaId = targetId`, si no, `cargaId = null` y `cargaConflicto = [...claims].sort()`. La tanda conserva su comportamiento actual.
- El historial se ordena por `data.fecha || at`, desempate `id` (solo presentación).

- [ ] **Step 1: Write the failing tests**

```js
test('dos cargas sobre B07 producen conflicto igual en cualquier orden de sincronización', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12');
  const lib = event('liberacion', [], { cargaId: c09.id, decision: 'liberada', fecha, nota: 'ok' }, '13');
  for (const order of [[c09, c12, lib], [lib, c12, c09]]) {
    const b07 = trace.project({ id: 'P1', traceEvents: order }, bags).bags[0];
    assert.equal(b07.cargaId, null);
    assert.deepEqual(b07.cargaConflicto, [c09.id, c12.id].sort());
    assert.equal(b07.estadoLiberacion, 'conflicto');
  }
});
test('la corrección confirma cualquiera de las dos cargas y conserva ambas referencias', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12');
  for (const target of [c09, c12]) {
    const other = target === c09 ? c12 : c09;
    const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: target.id, previousIds: other.id, reason: 'Revisión de planilla' }, '20', secondActor);
    const p = trace.project({ id: 'P1', traceEvents: [fix, c12, c09] }, bags);
    assert.equal(p.bags[0].cargaId, target.id);
    assert.equal(p.bags[0].cargaConflicto, null);
    const h = p.history.find(x => x.id === fix.id);
    assert.equal(h.actor.uid, 'UID-B');
    assert.equal(h.data.previousIds, other.id);
  }
});
test('una tercera reclamación posterior a la corrección reabre el conflicto', () => {
  const c09 = cycle(['B07'], '09'); const c12 = cycle(['B07'], '12'); const c14 = cycle(['B07'], '14');
  const fix = event('correccion', ['B07'], { field: 'cargaId', targetId: c09.id, previousIds: c12.id, reason: 'x' }, '20');
  const b07 = trace.project({ id: 'P1', traceEvents: [c09, c12, fix, c14] }, bags).bags[0];
  assert.equal(b07.cargaId, null);
  assert.equal(b07.cargaConflicto.length, 3);
});
```

- [ ] **Step 2: Run to verify they fail**

Run: `node --test bolsa-trace.test.js`
Expected: FAIL (hoy `cargaId` toma la última carga por `at`).

- [ ] **Step 3: Implement the rule in `project` and add `previousIds` to `fields.correccion`**

Calcular las reclamaciones y correcciones en una pasada previa sobre `events`; dejar de aplicar `setField(bag,'cargaId',…)` en el bucle. `estadoLiberacion` de la bolsa: `'conflicto'` si hay `cargaConflicto`; si no, el de su carga. Ajustar la prueba existente de corrección si dependía de sobrescritura.

- [ ] **Step 4: Run tests**

Run: `node --test bolsa-trace.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add bolsa-trace.js bolsa-trace.test.js
git commit -m "fix(setas-os): carga por asignación explícita con conflicto independiente del orden"
```

### Task 2: Código de carga calculado al capturar y persistido

**Files:**
- Modify: `bolsa-trace.js` (`makeEvent`, `fields.carga`, `project`)
- Test: `bolsa-trace.test.js`

**Interfaces:**
- Produces: `makeEvent({ type, bagIds, actor, at, data, loteCodigo, id })` — `id` opcional (UUID); si falta, `randomUUID()`. Test adicional: `makeEvent({…, id: 'X'}).id === 'X'`.
- Para `type==='carga'`, `makeEvent` — para `type==='carga'` exige `loteCodigo` (string no vacío) y `data.fecha` datetime válido, y guarda `data.codigo = cargaCode(loteCodigo, data.fecha, id)`. `cargaCode(loteCodigo: string, fecha: string, uuid: string) -> string` exportada. `project` usa `data.codigo` y nunca lo recalcula; si falta, la carga lleva `codigo: null` y `codigoNoRegistrado: true`.

- [ ] **Step 1: Write the failing tests**

```js
test('el código nace completo, con fecha de pared y sufijo del UUID', () => {
  const e = trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), loteCodigo: 'SDP-261212-SHI-R01', data: { fecha: '2026-12-12T09:00' } });
  assert.equal(e.data.codigo, `SDP-261212-SHI-R01-C20261212-0900-${e.id.replace(/-/g, '').slice(0, 4).toUpperCase()}`);
});
test('dos cargas en el mismo minuto conservan su código en cualquier orden', () => {
  const mk = () => trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), loteCodigo: 'L', data: { fecha: '2026-12-12T09:00' } });
  const a = mk(), b = mk();
  for (const order of [[a, b], [b, a]]) {
    const cs = trace.project({ id: 'P1', codigo: 'L', traceEvents: order }, bags).cargas;
    assert.equal(cs.find(c => c.id === a.id).codigo, a.data.codigo);
    assert.equal(cs.find(c => c.id === b.id).codigo, b.data.codigo);
  }
  assert.notEqual(a.data.codigo, b.data.codigo);
});
test('carga histórica sin código no recibe uno calculado', () => {
  const legacy = { ...cycle(['B07'], '01') }; delete legacy.data.codigo;
  const c = trace.project({ id: 'P1', codigo: 'L', traceEvents: [legacy] }, bags).cargas[0];
  assert.equal(c.codigo, null); assert.equal(c.codigoNoRegistrado, true);
});
test('carga sin código de lote se rechaza', () => {
  assert.throws(() => trace.makeEvent({ type: 'carga', bagIds: ['B07'], actor, at: at('00'), data: { fecha: '2026-12-12T09:00' } }));
});
```

Actualizar el helper `cycle` del archivo para pasar `loteCodigo: 'P1'`.

- [ ] **Step 2: Run to verify they fail** — `node --test bolsa-trace.test.js`, FAIL.
- [ ] **Step 3: Implement** — `cargaCode` arma `AAAAMMDD` y `HHMM` desde `fecha.slice(0,10)` y `fecha.slice(11,16)` (sin conversión de zona) y el sufijo con los 4 primeros caracteres hex del UUID. Añadir `'codigo'` a `fields.carga` para que sobreviva a la validación de `data`, pero sobrescribirlo siempre en `makeEvent`.
- [ ] **Step 4: Run tests** — PASS.
- [ ] **Step 5: Commit** — `fix(setas-os): código de carga persistido al capturar`.

### Task 3: Estado de inoculación por bolsas activas

**Files:**
- Modify: `bolsa-trace.js` (nueva función exportada)
- Test: `bolsa-trace.test.js`

**Interfaces:**
- Produces: `inoculationStatus(lote, bolsas) -> { activeIds: string[], inoculatedIds: string[], pendingIds: string[], complete: boolean }`. Usa `project` para `inoculadaEn`. Activa: `estado` no está en `['descartada','contaminada']`. `complete = activeIds.length > 0 && pendingIds.length === 0`.

- [ ] **Step 1: Write the failing tests**

```js
test('inoculación parcial no completa; completar las activas sí', () => {
  const i07 = event('inoculacion', ['B07'], { fecha }, '01');
  assert.deepEqual(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, bags).pendingIds, ['B08']);
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, bags).complete, false);
  const i08 = event('inoculacion', ['B08'], { fecha: '2026-12-04' }, '02');
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07, i08] }, bags).complete, true);
});
test('una bolsa contaminada no bloquea el cierre y cero activas nunca completa', () => {
  const i07 = event('inoculacion', ['B07'], { fecha }, '01');
  const withCont = [bags[0], { ...bags[1], estado: 'contaminada' }];
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [i07] }, withCont).complete, true);
  const none = bags.map(b => ({ ...b, estado: 'descartada' }));
  assert.equal(trace.inoculationStatus({ id: 'P1', traceEvents: [] }, none).complete, false);
});
```

- [ ] **Step 2–4:** fallar, implementar, pasar (`node --test bolsa-trace.test.js`).
- [ ] **Step 5: Commit** — `feat(setas-os): estado de inoculación por bolsas activas`.

### Task 4: Transición `inoculate` con ID determinista y reconciliación

**Files:**
- Modify: `field-events-model.js` (`createFieldEvent`), `field-action-sheet.js` (`confirmTransition`), `field-event-sync.js` (rama de error), `functions/accept-field-event.js` (parche del lote), `firebase/firestore.rules` (proteger `lastTransition`)
- Test: `field-events-model.test.js`, `field-event-sync.test.js`, `tests/functions/accept-field-event.test.js`, `test/firestore.rules.test.js`

**Interfaces:**
- Produces: `createFieldEvent(batchId, from, to, operatorId, occurredAt, expectedBatchRevision = null, eventId = null)`; si `eventId` es string no vacío se usa en lugar de `generateEventId()`. `confirmTransition({ …, eventId = null })` lo pasa. El servidor, al aceptar, añade al lote `lastTransition: { eventId, to, operatorId, acceptedAt }`. La sincronización, ante `content_mismatch` con `event.id` que empieza por `inoculate:`, liquida la entrada como `'superseded'` (`errorCode: 'content_mismatch'`) en lugar de `'rejected'`.

- [ ] **Step 1: Write the failing tests**
  - `field-events-model.test.js`: `createFieldEvent('P1','cooling','inoculated','u',iso,0,'inoculate:P1').id === 'inoculate:P1'`.
  - `tests/functions/accept-field-event.test.js`: «respuesta perdida tras aceptar el cierre»: aceptar `inoculate:P1`, reenviar el mismo objeto → mismo recibo y `revision === 1`; el lote guarda `lastTransition.operatorId` del primero. «Segundo celular con contenido distinto» con el mismo ID y otro `occurredAt` → `content_mismatch` y el lote conserva `lastTransition` del primero.
  - `field-event-sync.test.js`: transporte que lanza `content_mismatch` para `inoculate:P1` → resultado `status: 'superseded'`; para un ID normal sigue `'rejected'`.
  - `test/firestore.rules.test.js`: un cliente que escribe `lastTransition` en `bitacora_lotes` es rechazado.
- [ ] **Step 2: Run** — `npm run test:unit` (y `node --test tests/functions/accept-field-event.test.js` si el runner no lo incluye); FAIL en los nuevos.
- [ ] **Step 3: Implement** los cambios de las interfaces. En las reglas, añadir `lastTransition` a las mismas comprobaciones que `lifecycleState`/`revision` (líneas ~143, ~174 y ~397).
- [ ] **Step 4: Run** — PASS. Las reglas necesitan el emulador como en las pruebas existentes de `test/firestore.rules.test.js`; si no está disponible localmente, dejarlo anotado y ejecutar en CI.
- [ ] **Step 5: Commit** — `feat(setas-os): cierre de inoculación con id determinista y registro de quién lo cerró`.

### Task 5: Cableado en la app y el panel

**Files:**
- Modify: `simulador-app.jsx` (`onEvent` de `BolsaTracePanel`, `enqueueFieldTransition`, `requestLotTransition`/`commitSheetAction` vía opciones), `views/bolsa-trace-panel.jsx`
- Regenerar: `simulador-app.js`, `sw.js` con `node build.js`

**Interfaces:**
- Consumes: `makeEvent({…, loteCodigo})` (Task 2), `inoculationStatus` (Task 3), `confirmTransition({eventId})` y estado `'superseded'` (Task 4), `cargaConflicto`/`estadoLiberacion:'conflicto'`/`codigoNoRegistrado` (Tasks 1–2).
- Comportamiento:
  - `onEvent`: pasa `loteCodigo: lote.codigo || lote.id` a `makeEvent`. Tras guardar un evento `inoculacion` (desde cualquiera de las dos entradas), calcula `inoculationStatus` con el lote ya actualizado y solo si `complete` llama a `commitSheetAction(…,'inoculate',{spawnLotId})`. Ya no depende de `traceInoculationRequest` para decidir la transición.
  - `enqueueFieldTransition(lote, from, to, { eventId })`: para `to==='inoculated'` usa `eventId = 'inoculate:' + lote.id`; antes de crear, busca en la cola un evento con ese `id` (cualquier estado salvo `cancelled`) y, si existe, lo reenvía tal cual.
  - Panel: el campo «Lote de semilla usado» aparece y es obligatorio en ambas entradas de inoculación. Cabecera de la sección: «n de N inoculadas» y lista de pendientes desde `inoculationStatus`. En la carga, mostrar el código calculado (`cargaCode` sobre la fecha del formulario y un UUID generado al abrir el formulario, el mismo que se pasa a `makeEvent` como `id`) antes de «Guardar registro». En la ficha de bolsa: «Conflicto de carga · pendiente de resolver» y los códigos en conflicto cuando `cargaConflicto`; «código no registrado en la captura» cuando `codigoNoRegistrado`. La corrección de carga ofrece como destino solo las cargas en conflicto de las bolsas seleccionadas (o todas si no hay conflicto) y rellena `previousIds` con las demás.
  - Si el cierre queda `'superseded'`, aviso: «El cierre de inoculación ya lo registró otro dispositivo», mostrando `lote.lastTransition.operatorId` cuando llegue por sincronización.

- [ ] **Step 1:** Implementar los cambios.
- [ ] **Step 2:** `node build.js` y `npm run test:unit`; PASS (incluye las pruebas de build y de bundle al día).
- [ ] **Step 3: Commit** — `feat(setas-os): conflicto de carga, código visible y cierre de inoculación en la ficha móvil`.

### Task 6: Pruebas de aceptación en navegador

**Files:**
- Modify: `e2e/bag-trace-acceptance.browser.cjs` (o crear `e2e/bag-trace-audit.browser.cjs` con el mismo arnés)

Usar el arnés de `e2e/lot-lifecycle.browser.cjs` (función `acceptFieldEvent` real con Firestore en memoria) a 390 × 844. Tres escenarios:

1. **Conflicto de carga:** dos contextos de navegador (dos «celulares») registran sobre B07 cargas de 09:00 y 12:00 sin conexión; se libera la de 09:00; se sincroniza en orden A→B y, en otra corrida, B→A. Tras recargar, ambos muestran «Conflicto de carga · pendiente de resolver» en B07. Resolver hacia la de 09:00 en una corrida y hacia la de 12:00 en otra; el historial muestra las dos referencias, el motivo y quién resolvió.
2. **Códigos estables:** dos contextos crean cargas con `fecha` idéntica; antes de confirmar, se lee el código mostrado; tras sincronizar en ambos órdenes, la ficha muestra exactamente ese código en cada carga.
3. **Inoculación en dos días, desde las dos entradas:** con «Inocular» de la ficha, inocular B07; recargar; B08 aparece en pendientes y el lote sigue en su etapa anterior. Inocular B08 → el lote pasa a inoculado una vez (`aceptados` contiene un solo `inoculated`, `revision` sube en 1). Repetir el escenario con «Inoculación por fecha». Variante de respuesta perdida: el `route` de `acceptFieldEvent` acepta y luego devuelve error de red la primera vez; tras reconectar, el reenvío devuelve el mismo recibo y la revisión del lote avanzó una sola vez. Las dos fechas, las cargas y los códigos se conservan.

- [ ] **Step 1:** Escribir los escenarios.
- [ ] **Step 2:** Ejecutar `node e2e/<archivo>.browser.cjs`; PASS. Ejecutar también `node e2e/lot-lifecycle.browser.cjs` y `node e2e/bag-trace-acceptance.browser.cjs`; PASS.
- [ ] **Step 3: Commit** — `test(setas-os): aceptación de conflicto de carga, códigos estables e inoculación en dos días`.

### Task 7: Verificación final

- [ ] `node build.js` sin cambios pendientes; `npm run test:unit`; `npm run test:browser`; `git diff --check`.
- [ ] Anotar en la adenda del diseño que la función `acceptFieldEvent` cambió (parche `lastTransition`) y requiere despliegue de Functions y reglas.
