# Trazabilidad por bolsa para el piloto de shiitake — diseño

Fecha: 2026-12-03 · Estado: borrador para aprobación · Base: `main` 8d98772

## Intención

El piloto del lote 1 (DEC-033, ficha DOC-0162) son 30 bolsas de 2,0 kg de sustrato húmedo preinoculación, preparadas en varias tandas y esterilizadas en varias cargas del All American 1941X (estimación sin medir: 2–3 bolsas por ciclo, 10–15 ciclos). Sebastián registra desde el celular en Tenjo durante las pruebas y primeros cultivos; luego un operario. Hoy la ficha móvil permite avanzar el lote, pero no reconstruir qué tanda, qué carga térmica y qué fecha de inoculación corresponde a cada bolsa. Sin eso no se pueden agrupar resultados por carga, tanda, fecha y posición como exige DOC-0162 §6.

## Criterio de aceptación

Tras cerrar y volver a abrir la app, en un celular (390 × 844), el operario elige **B07** y lee juntos: tanda, carga real, fecha de inoculación, posición y observaciones. Se repite con otra bolsa **de la misma tanda que pasó por una carga distinta**, y la ficha muestra la carga de cada una.

## Objetivos

1. **Registro de tandas** dentro de la preparación del lote: por tanda real, fecha, pellets kg, salvado kg, cal g, agua kg, pH, método de pH, desvío/nota. Cada bolsa queda asociada a una tanda.
2. **Pantalla «Carga de autoclave»** (móvil): el operario abre la pantalla con las bolsas delante, marca las que entran y confirma una vez. Cada ciclo productivo recibe **su propio ID**, distinto aunque dos cargas del mismo día usen la misma configuración. Lleva una **referencia opcional a la configuración calificada** del módulo de calificación existente (`autoclave-qualification.js`). Registra lo ocurrido: fecha/hora, presión, tiempo de mantenimiento, indicador, desvío.
3. **Liberación pendiente visible:** si la carga no tiene configuración calificada, se registra igual y la carga y sus bolsas muestran «pendiente de liberación» en la ficha. No se bloquea.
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
- **Liberación de una carga:** solo por registro humano explícito «liberada», con quién y cuándo. Asociar una configuración calificada no la libera. Estados de la carga: `pendiente_liberacion` → `liberada`. La acción de liberar queda en el historial del lote.
- **Una bolsa pasa por una sola carga** en este alcance: `cargaId` es un valor único. La carga es el ciclo físico; reasignarla (corrección A) deja constancia del valor anterior.

## Decisiones del diseñador (corregibles)

- **Dónde vive el dato:** en la bolsa (`tandaId`, `cargaId`, `inoculadaEn`, `posicion`) y en el lote (`tandas[]`, `cargas[]`, `registroIncubadora[]`), sincronizado con las escrituras existentes de Bitácora. Evita una colección nueva en Firestore. Revisar las reglas de Firestore por si validan campos.
- **Formato del ID de carga:** `<código de lote>-C<nn>` correlativo por lote.
- **Fecha de inoculación y división de lotes:** DOC-0162 separa lotes por fecha real de inoculación. La app guarda la fecha por bolsa y, si en un mismo lote aparecen fechas distintas, lo muestra como aviso; no divide el lote automáticamente.
- **Acceso:** «Carga de autoclave» y «Registrar tanda» se abren desde la ficha del lote en las etapas de preparación/tratamiento térmico; «Inoculación» reutiliza el diálogo existente y añade la selección de bolsas; «Registro de incubadora» desde la ficha en incubación.

## Respuestas de la revisión del constructor

- **Datos previos:** no hay lotes activos (CURRENT_OPERATIONS, 2026-12-01); el piloto empieza limpio. No hace falta importación.
- **Tanda ↔ bolsa (decisión del diseñador):** las 30 bolsas existen desde la planificación. «Registrar tanda» usa el mismo patrón que la carga: se marcan las bolsas llenadas con esa tanda.
- **Registro de incubadora (decisión del diseñador):** por incubadora (sala), no por lote, porque varios lotes por fecha de inoculación pueden compartirla. Se guarda como documento por registro mediante `SetasRemoteSyncDB.crearDocumento` en una colección propia; esto revoca, solo para este registro, la preferencia de no crear colecciones.
- **Varios dispositivos (decisión del diseñador):** `tandas[]` y `cargas[]` se fusionan por `id` al sincronizar (ver `sync-merge.js`), nunca última-escritura-gana sobre el arreglo entero.
- Reglas de Firestore: `bitacora_lotes` y `bitacora_bolsas` no validan los campos nuevos; solo bloquean `lifecycleState`/`revision` y `foto`.

## Para el constructor

- Diseño visual dentro del sistema existente (`fieldos-tokens.css`, `ds-2026`).
- Estructura interna de los registros y nombres de campos.
- Cómo leer las configuraciones calificadas del módulo existente.
- Pruebas: unitarias del modelo y una prueba de navegador que reproduzca el criterio de aceptación (B07 y una bolsa de la misma tanda en otra carga, tras recargar).
