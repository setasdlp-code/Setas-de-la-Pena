# Trazabilidad por bolsa para el piloto de shiitake — diseño

Fecha: 2026-12-03 · Estado: borrador para aprobación · Base: `main` 8d98772

## Intención

El piloto del lote 1 (DEC-033, ficha DOC-0162) son 30 bolsas de 2,0 kg de sustrato húmedo preinoculación, preparadas en varias tandas y esterilizadas en varias cargas del All American 1941X (estimación sin medir: 2–3 bolsas por ciclo, 10–15 ciclos). Sebastián registra desde el celular en Tenjo durante las pruebas y primeros cultivos; luego un operario. Hoy la ficha móvil permite avanzar el lote, pero no reconstruir qué tanda, qué carga térmica y qué fecha de inoculación corresponde a cada bolsa. Sin eso no se pueden agrupar resultados por carga, tanda, fecha y posición como exige DOC-0162 §6.

## Criterio de aceptación

Tras cerrar y volver a abrir la app, en un celular (390 × 844), el operario elige **B07** y lee juntos: tanda, carga real, fecha de inoculación, posición y observaciones. Se repite con otra bolsa **de la misma tanda que pasó por una carga distinta**, y la ficha muestra la carga de cada una. Si B07 vuelve a pasar por una carga pendiente después de una liberada, se muestra la pendiente tras recargar y se conserva la anterior en el historial.

## Objetivos

1. **Registro de tandas** dentro de la preparación del lote: por tanda real, fecha, pellets kg, salvado kg, cal g, agua kg, pH, método de pH, desvío/nota. Cada bolsa queda asociada a una tanda.
2. **Pantalla «Carga de autoclave»** (móvil): el operario abre la pantalla con las bolsas delante, marca las que entran y confirma una vez. Cada ciclo productivo recibe **su propio ID**, distinto aunque dos cargas del mismo día usen la misma configuración. Lleva una **referencia opcional a la configuración calificada** del módulo de calificación existente (`autoclave-qualification.js`). Registra lo ocurrido: fecha/hora, presión, tiempo de mantenimiento, indicador, desvío.
3. **Liberación pendiente visible:** toda carga nace pendiente. Una persona autorizada registra la liberación con identidad y fecha. Asociar una configuración conserva el estado actual. La bolsa muestra su carga más reciente y el estado de esa carga, y permite consultar las anteriores.
4. **Fecha real de inoculación por bolsa:** al inocular, el operario confirma qué bolsas se inocularon ese día; cada una guarda la fecha.
5. **Corrección en bloque** (opción A) solo para reasignar tanda/carga ya registradas; deja constancia del cambio (antes, después, quién, cuándo) en el historial del lote.
6. **Ficha de bolsa** en móvil que reúne los cinco datos del criterio.
7. **Puntos comunes:**
   - Registro diario de incubadora (DOC-0162 §6): fecha/hora, aire control mín/máx, aire Inkbird, núcleo testigo, relé/alarma, observación y acción. Entrada manual; el núcleo es medición independiente, no telemetría del nodo.
   - Corregir historial `UNDEFINED → UNDEFINED`: `batch-sheet.js` crea `batch_state_transition` con `from/to` dentro de `payload` (líneas ~905 y ~1121) y los lee en el nivel superior (líneas ~475 y ~541). Leer de `payload` con respaldo al nivel superior para eventos ya guardados.
   - Móvil: resumen e **historial** del lote antes de las 30 tarjetas de bolsa.
   - Campos por bolsa **posición** (texto libre, p. ej. «estante 2, izq.») y **pardeamiento** (observación con fecha).

## No objetivos

- No crear otro formulario de calificación del autoclave ni cambiar sus criterios.
- No decidir la liberación: la app muestra el estado; la decisión es humana (G1–G4).
- No integrar el núcleo testigo ni el Inkbird al ESP32/telemetría.
- No calcular capacidad del 1941X ni fijar ciclos.

## Anti-objetivos

- Que la app permita parecer liberado algo que no lo está (ocultar «pendiente»).
- Rellenar datos no medidos: vacío es vacío, cero es cero (contrato de captura vigente).
- Que la reasignación en bloque borre la asignación original sin rastro.

## Restricciones

- Trabajar solo en `field-os-simulador/setas-os/`; fuentes JSX listadas en `jsx-sources.cjs`; regenerar bundle con `node build.js`.
- Funciona sin conexión: escritura local primero, sincronización por la cola existente (`encolarSync` / `actualizarBolsa`, `actualizarLote`).
- No escribir `lifecycleState` ni `revision` desde el cliente; las transiciones siguen pasando por `acceptFieldEvent`.
- Sin datos sintéticos en producción; pruebas con fixtures.

## Enfoques considerados

- **A. Campos en la tabla de bolsas con asignación en bloque.** Cambio mínimo, pero el dato se reconstruye después; no hay momento natural de captura. **Se conserva solo para correcciones.**
- **B. Escanear QR de cada bolsa al cargar.** Auditable, pero 30+ escaneos y cambio de contrato del servidor. Descartado.
- **C. Pantalla de carga con selección de bolsas. Elegido** por Sebastián: se registra cuando las bolsas están delante, una confirmación por ciclo.

## Decisiones tomadas por Sebastián

- C para captura, A solo para corrección con constancia.
- ID propio por ciclo productivo + referencia a configuración calificada cuando exista.
- Sin calificación: registrar y mostrar «pendiente de liberación».
- Fecha de inoculación capturada confirmando las bolsas inoculadas ese día.
- Los cuatro puntos comunes; en móvil, historial antes de las tarjetas.

## Decisiones del diseñador (corregibles)

- **Dónde vive el dato:** eventos con identidad estable en el lote del programa. La ficha de cada bolsa reconstruye su tanda, los pasos físicos por carga, las correcciones, fecha de inoculación, posición y observaciones. Cada entrada de incubadora se guarda en un documento propio de la sala.
- **Formato del ID de carga:** `UUID` generado durante la captura, también sin conexión. El identificador se conserva en cada reintento.
- **Fecha de inoculación y división de lotes:** DOC-0162 separa lotes por fecha real de inoculación. El programa agrupa las bolsas inoculadas en lotes identificables por fecha real y mantiene las pendientes en el programa con sus asignaciones originales.
- **Acceso:** «Carga de autoclave» y «Registrar tanda» se abren desde la ficha del lote en las etapas de preparación/tratamiento térmico; «Inoculación» reutiliza el diálogo existente y añade la selección de bolsas; «Registro de incubadora» desde la ficha en incubación.

## Respuestas de la revisión del constructor

- **Datos previos:** no hay lotes activos (CURRENT_OPERATIONS, 2026-12-01); el piloto empieza limpio. No hace falta importación.
- **Tanda ↔ bolsa (decisión del diseñador):** las 30 bolsas existen desde la planificación. «Registrar tanda» usa el mismo patrón que la carga: se marcan las bolsas llenadas con esa tanda.
- **Registro de incubadora (decisión del diseñador):** por incubadora (sala), no por lote, porque varios lotes por fecha de inoculación pueden compartirla. Se guarda como documento por registro mediante `SetasRemoteSyncDB.crearDocumento` en una colección propia; esto revoca, solo para este registro, la preferencia de no crear colecciones.
- **Varios dispositivos (decisión del diseñador):** las operaciones de captura se agregan por identidad estable. La prueba cubre dos teléfonos desconectados, orden inverso de sincronización y reintento de la misma operación.
- Reglas de Firestore: `bitacora_lotes` y `bitacora_bolsas` no validan los campos nuevos; solo bloquean `lifecycleState`/`revision` y `foto`.

## Para el constructor

- Diseño visual dentro del sistema existente (`fieldos-tokens.css`, `ds-2026`).
- Estructura interna de los registros y nombres de campos.
- Cómo leer las configuraciones calificadas del módulo existente.
- Pruebas: unitarias del modelo y una prueba de navegador que reproduzca el criterio de aceptación (B07 y una bolsa de la misma tanda en otra carga, tras recargar).

## Adenda 2026-12-10 — correcciones tras la auditoría de `main` 03034ce

Diseño corto aprobado por Sebastián con tres ajustes. Hallazgos verificados en `bolsa-trace.js` y `simulador-app.jsx` de `03034ce`: los eventos se ordenan por hora de guardado (`at`), la carga se sobrescribe en la bolsa, el código `C<nn>` se recalcula por orden de llegada y «Inocular» avanza el lote con una selección parcial.

### 1. Una bolsa, una carga; conflicto explícito
- La carga vigente de una bolsa es la **asignación explícita**: la primera carga que la reclama o la que confirme una corrección. Nunca se deduce de la hora.
- `data.fecha` (hora real del ciclo) solo ordena el historial.
- Si dos cargas reclaman la misma bolsa, todos los dispositivos muestran «Conflicto de carga · pendiente de resolver», aunque una de las cargas esté liberada. La bolsa no muestra estado de liberación mientras dure el conflicto.
- Resolución: evento `correccion` que confirma cualquiera de las dos cargas, incluida la original. Registra ambas referencias, el motivo, quién resolvió y cuándo.
- El resultado no depende del orden de sincronización.
- **Prueba:** B07 en carga de 09:00 (liberada) y en carga de 12:00 (pendiente), registradas en dos dispositivos. Sincronizar en ambos órdenes: los dos muestran el conflicto. Resolver hacia la original y, en otra corrida, hacia la segunda: el historial conserva las dos referencias.

### 2. La inoculación del lote se cierra al completar las bolsas activas
- **Bolsa activa:** `estado` distinto de `descartada` y `contaminada`, el mismo criterio que ya usa la vista de salas.
- Cada bolsa guarda su fecha. La ficha muestra «n de N inoculadas» y la lista de pendientes.
- La transición `inoculate` del lote se solicita solo cuando todas las bolsas activas tienen fecha. Se solicita una sola vez, con un identificador de evento determinista por lote, para que un reintento tras desconexión no la duplique; el servidor ya rechaza la transición si el lote está inoculado. Lo mismo aplica desde «Inocular» en la ficha y desde «Inoculación por fecha».
- **Prueba:** desde cada una de las dos entradas, inocular B07 hoy, cerrar la app y comprobar que B08 sigue pendiente y el lote no avanzó. Inocular B08 mañana y comprobar que el lote avanza una vez y que se conservan las dos fechas, las cargas y los códigos. Repetir el último paso con una desconexión y un reintento.

### 3. El código de carga nace completo y no se recalcula
- Formato: `<código de lote>-C<AAAAMMDD>-<HHMM>-<4 primeros caracteres del UUID en mayúscula>`, con fecha y hora de Tenjo (America/Bogota) tomadas de la hora real del ciclo. Ejemplo: `SDP-…-C20261212-0900-7F3A`.
- Se calcula al capturar, se muestra al operario antes de confirmar y se guarda en el evento (`data.codigo`). `project()` no lo recalcula.
- El UUID completo sigue siendo la identidad.
- **Prueba:** dos dispositivos sin conexión crean cargas con la misma hora real. Cada código leído antes de sincronizar coincide con el que se muestra después, sincronizando en cualquier orden.

### Compatibilidad
- Los códigos ya guardados en eventos se conservan tal cual.
- Una carga histórica sin código persistido no recibe un código calculado por su posición, porque ese orden no demuestra qué vio el operario. Se muestra con su hora real y su UUID corto, con la marca «código no registrado en la captura». Si hay datos de campo así, se revisan con Sebastián antes de asignar nada.

### Decisión del diseñador
- Identificador determinista de la transición: `inoculate:<loteId>`. Verificar en el plan que `acceptFieldEvent` deduplica por identificador; si no lo hace, basta con el rechazo por estado.

### Precisiones de aprobación (2026-12-10)
- **Cierre de la inoculación:** exige al menos una bolsa activa y fecha en todas las activas. Con cero activas no se solicita la transición. El contador, la lista de pendientes y las dos entradas de inoculación usan una única función con este criterio.
- **Transición única:** `acceptFieldEvent` ya deduplica por ID dentro de la transacción. Un mismo contenido y operador devuelve el recibo original; un contenido distinto devuelve `content_mismatch`. El evento `inoculate:<loteId>` se guarda completo antes del primer envío y se reenvía sin cambios. Si otro celular recibe `content_mismatch`, se reconcilia con el cierre aceptado y conserva quién lo registró.
- **Prueba decisiva:** el servidor acepta el cierre y la respuesta se pierde; al reconectar, el celular recupera el mismo recibo y la revisión del lote avanza una sola vez.
