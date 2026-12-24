# Perito: revisar cambios y recuperar el borrador

**Fecha:** 2026-12-24 · **Base:** `b855c00` (`field-os-simulador/setas-os/` idéntico a `b665d83f`) · **Continúa:** [plan de navegación](plan-perito-formulador.md), [auditoría de evidencia](auditoria-perito-produccion-2026-12-14.md)

**Goal:** El operador ve qué cambiaría Auto-mejorar y qué queda sin resolver, cancela sin efectos, o aplica y deshace una vez. Con las mismas entradas, deshacer devuelve el mismo borrador y las mismas sugerencias en el mismo orden.

**Architecture:** Un módulo puro (`perito-draft.js`) decide las transiciones del borrador. `simulador-app.jsx` tiene un solo punto para editar y otro para reemplazar. `views/perito-review.jsx` presenta la propuesta con los evaluadores existentes.

## Auditoría de la propuesta original

| Punto de la propuesta | Verificado en el código | Decisión |
| --- | --- | --- |
| Checkout atrasado 496 commits | La rama ya está en `main`; nada cambió en `setas-os/` | Sin acción |
| Deshacer deja otro contexto de sugerencias | Correcto: `undoLastRec` no restaura `usageCounts` ni `appliedIcons`, y ambos entran a `generateOptimizer` | Tarea 1 |
| Cruce entre borradores (Bodega, Morphing, escenarios) | Lista incompleta y en parte inexacta. `setLockedIds([])` crea otro arreglo y ya vacía el historial en recetario, versión nueva, generador, «Usar esta receta» y Limpiar. Quedan sin vaciar, con la misma especie: Bodega, importar JSON, promoción, receta inversa, ensayo de prototipo, Morphing y el adaptador `SetasFormulatorAPI.applyRecipe` | Tarea 1, ruta explícita |
| Edición manual entre dos ajustes | Defecto de pérdida de datos: `updP`, `addI` y `remI` no tocan el historial, y Deshacer descarta lo escrito | Tarea 1, frontera por contenido |
| Usar la revisión del Perito para detectar propuestas vencidas | Insuficiente en ambos sentidos: no incluye `optUseStock`, `optimizerINGS`, `histStats` ni contadores; y sube con cada sincronización de `saved`, bitácora o telemetría | Clave por valores, no por contador |
| Descartar resultados asíncronos tardíos | `autoImproveRecipeDetailed` es síncrono. No hay carrera asíncrona | Eliminado. Se prueba propuesta vencida y propuesta reemplazada |
| Resultado previsto = resultado aplicado | Omitido: `histStats` depende de la receta (similitud con lotes), y Auto-mejorar puntúa la candidata con el historial de la receta inicial. El índice previsto puede no ser el que se ve al aplicar | Tarea 2: reevaluar la candidata con su propio historial |
| Costo de catálogo contra costo de Bodega | Omitido: `effectiveINGS[].cost` ya mezcla precio de Bodega, precio editado y catálogo por ingrediente | Tarea 2: rotular la fuente y no restar fuentes distintas |
| Sección nueva «Qué falta» | Ya existe: «Siguiente paso» y «Ver N comprobaciones» en `perito-ui-bridge.js` | No se duplica. Falta anunciar cambios por ID y conservar el foco al repintar |
| Reemplazar con diff | Solo recetario e importación JSON confirman hoy. Bodega, generador, receta inversa y otros reemplazan sin aviso | Tarea 3 |
| Comandos de verificación | `perito:regression` sale 1 sin corpus (`NO_CORPUS`), esperado. `perito:drift` compara con `HEAD~1` por defecto | Usar `--baseline=origin/main` y exigir exactamente exit 1 en regresión |
| Un PR por fase | La sesión trabaja en una rama y abrir PR exige petición | Commits separables por tarea; sin PR hasta que se pida |

## Global Constraints

- Directorio de trabajo: `field-os-simulador/setas-os/`. Leer `AGENTS.md` (raíz) §1–4 y `SETAS_OS_CANONICAL.md`.
- No cambian: puntaje, ranking, parámetros biológicos, `scoring.js`, `recipe-optimizer.js`, `substrate-*.js`, `species-targets.js`, `perito-scenarios*.js`, permisos ni compuertas de producción. `autoImproveRecipeDetailed` y `autoImproveIsBetter` conservan su comportamiento.
- Sin almacenamiento nuevo, escrituras en la nube, movimientos de inventario ni compras.
- `simulador-app.js` y `sw.js` solo se regeneran con `node build.js`, y se incluyen en el commit del fuente.
- Los archivos de `jsx-sources.cjs` comparten un solo ámbito: sin imports ni nombres de nivel superior repetidos. Un módulo puro usa el patrón IIFE de `lot-record.js` (`module.exports` + `globalThis.Setas…`).
- Interfaz en español, sin tuteo nuevo y con el tono existente. Un dato no disponible se muestra «Sin datos» o «Sin verificar», nunca 0.
- Los `data-testid` existentes se conservan. No se omiten ni debilitan pruebas; una prueba existente solo cambia cuando la tarea cambia ese flujo, y conserva sus aserciones finales.
- Prueba roja antes del cambio. No se añaden dependencias.
- Navegador: `export SETAS_CHROMIUM_EXECUTABLE=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.

## Verificación común

```sh
node build.js
npm run test:unit
node e2e/perito-auto-improve.browser.cjs
node e2e/perito-readiness.browser.cjs
npm run perito:drift -- --baseline=origin/main   # sin deriva
npm run perito:regression                        # exit 1 NO_CORPUS: esperado, no es validación
npm run test:gates
git diff --check
```

Línea base en `b855c00`: unitarias, ambos e2e y deriva pasan; regresión sale 1 por falta de corpus.

---

## Task 1: Restaurar el estado completo de edición

**Files:** crear `perito-draft.js`, `perito-draft.test.js`, `e2e/perito-draft-undo.browser.cjs`; modificar `jsx-sources.cjs`, `simulador-app.jsx`; regenerar.

**Interfaz** (`globalThis.SetasPeritoDraft`), pura y sin mutar entradas:

- `recipeKey(recipe)`: clave por contenido y orden, `[[id, Number(p)||0], …]` en JSON. Reemplaza a `recipeKeyOf`.
- `diffRecipeRows(before, after)`: `[{id, before, after, kind:'added'|'removed'|'changed'}]`, primero en el orden de `before` y luego las añadidas; ignora diferencias ≤ 0.000001. Una fila ausente tiene `null` en su lado, no 0.
- `commitEdit({history, state, next, icons=[], ingredientIds=[], summary=null})` → `{changed, history, state}`. `state` = `{recipe, usageCounts, appliedIcons, summary}`.
  - Si `next` tiene la misma clave que `state.recipe`: `changed:false` y se devuelven los mismos `history` y `state`.
  - Si la última entrada no termina en `state.recipe` (edición sin registrar), se descarta el historial anterior antes de añadir la nueva.
  - La entrada guarda copia inmutable de `state` completo y `afterKey`.
  - Cada elemento de `icons` e `ingredientIds` suma 1 (repetidos cuentan repetido), igual que hoy.
- `canUndo(history, recipe)`: hay entradas y la última `afterKey` coincide con `recipe`.
- `undoEdit({history, recipe})` → `null` si no se puede, o `{history, state}` con el estado anterior exacto.

**Integración:**

- [ ] Pruebas rojas primero, en navegador y sobre el código actual: (a) sugerencia → deshacer deja la misma lista ordenada de sugerencias; usar un caso con alternativas empatadas para que `usageCounts` importe; si ningún caso cambia el orden visible, demostrarlo a nivel de `generateOptimizer` y decirlo en el informe; (b) dos ediciones y dos deshacer; (c) sugerencia → escribir un porcentaje → Deshacer no puede descartar lo escrito; (d) misma especie, reemplazo por `SetasFormulatorAPI.applyRecipe`, importación JSON y Bodega → no se ofrece Deshacer.
- [ ] Una función `commitDraftEdit(next, meta)` para: sugerencia simple y combinada (`applyOptStep`), Auto-mejorar, `PeritoAdvisorPanel.onApply`, `autoBalance` y Morphing (es la misma especie y respeta bloqueos: es una edición). Auto-mejorar completo es una sola entrada.
- [ ] Una función `replaceDraft(recipe, {sKey, lockedIds})` que vacía el historial y el resumen, para todo reemplazo: Bodega, optimizador rápido, recetario, versión nueva, promoción, importar JSON, ensayo de prototipo, «Usar esta receta», Limpiar, dos botones del generador, receta inversa y el adaptador nativo. Conserva exactamente qué especie y bloqueos fija hoy cada ruta. El adaptador se registra una sola vez: evitar cierres obsoletos.
- [ ] `updP`, `addI` y `remI` siguen sin registrarse; la frontera sale de `canUndo`. Los dos botones Deshacer usan `canUndo`; el contador muestra las entradas disponibles.
- [ ] Se conserva: cambiar especie o bloqueos vacía el historial; los contadores se reinician solo al cambiar de especie.
- [ ] El resumen de Auto-mejorar se restaura al deshacer una edición posterior si su contexto aún coincide.

**Salida:** igualdad profunda de filas y contadores, misma lista ordenada de sugerencias con entradas fijas, ningún Deshacer entre borradores, un no-op añade cero entradas, ambos botones probados.

## Task 2: Revisar Auto-mejorar antes de aplicar

**Files:** crear `views/perito-review.jsx`, `e2e/perito-review.browser.cjs`; modificar `perito-draft.js` y su prueba, `jsx-sources.cjs`, `simulador-app.jsx`, `e2e/perito-auto-improve.browser.cjs`; regenerar.

- [ ] `contextKey(input)` en `perito-draft.js`: cadena determinista por valores (orden de claves irrelevante; `Set` y `Map` normalizados) de receta, especie, bloqueos, `optUseStock`, kilos por ingrediente, lote (`numBags`, `kgBag`, `hObj`), `peritoInventoryLoaded`, `histStats`, contadores, íconos, `hasCompositionEstimate`, IDs habilitados en el optimizador y costo por ingrediente. No incluye `saved`, bitácora ni telemetría en bruto. Existencia ausente y cero registrado producen claves distintas. El resumen de la tarea 1 usa esta clave.
- [ ] Separar el botón en proponer, cancelar y confirmar. Proponer ejecuta `autoImproveRecipeDetailed` una vez y guarda en memoria filas exactas, pasos y clave. No toca borrador, historial, contadores ni `localStorage`.
- [ ] Reevaluar actual y candidata con el mismo evaluador que verá el operador tras aplicar: cada receta con su propio `historicalEB(sKey, histRows, receta)`. Si la candidata reevaluada no mejora según `autoImproveIsBetter`, tratarlo como «sin cambio».
- [ ] Sección en línea **Revisar cambios** (`data-testid="perito-review"`), en este orden: alertas críticas que quedan, con su nombre (antes del índice); tabla Indicador / Actual / Propuesta con alertas críticas, cobertura de Bodega y costo estimado; «Ver cambios por ingrediente» con todas las filas, incluidas redistribución, añadidas y retiradas; comparación ampliada con índice y rango de EB con su etiqueta de evidencia; límite «Aplicar modifica solo el borrador. No autoriza producción.»; botones **Aplicar al borrador** y **Cancelar**.
- [ ] Alertas críticas: la misma fuente para ambas columnas y para los nombres. Es la que ve el operador en la lista del Perito tras aplicar.
- [ ] Bodega: `SetasPeritoReadiness.assessReadiness` sin `preparation` para ambas recetas, de modo que usen la misma fórmula y nunca se reutilice la preparación del borrador activo. Estado `unknown` → «Sin verificar». El módulo puede no estar cargado en el harness: también «Sin verificar».
- [ ] Costo: COP/kg seco con fuente (Bodega, editado, catálogo o mixto). Diferencia solo si ambas recetas tienen una sola fuente y es la misma. Un ingrediente sin precio → «Sin datos».
- [ ] Aplicar compara la clave más reciente al pintar y al pulsar. Si no coincide: **La receta o los datos cambiaron. Volver a comparar.**, con el botón para recalcular y sin aplicar. Una propuesta se consume una sola vez.
- [ ] Una propuesta nueva sustituye a la anterior. Cambiar de especie o reemplazar el borrador la cierra. Mantener `disabled` con composición estimada.
- [ ] Sin mejora: conservar el resumen actual con `data-steps="0"`; historial intacto.
- [ ] Foco: al abrir, al título; al cancelar o con Escape dentro de la sección, al botón que la abrió; al aplicar, al resumen, que anuncia el resultado y ofrece Deshacer.
- [ ] Ampliar `perito-auto-improve.browser.cjs` con la revisión intermedia y conservar sus aserciones de resumen y deshacer.

**Pruebas:** borrador aplicado = candidata mostrada; índice y alertas de la revisión = los del Perito tras aplicar; cancelar deja receta, contadores e historial iguales; doble clic crea una entrada; vencida por porcentaje, bloqueo, modo de Bodega, existencias y tamaño de lote con receta idéntica; inventario ausente contra cero; fila bloqueada; filas reordenadas; propuesta reemplazada; sin resultado. A 360 px sin desborde horizontal.

## Task 3: Conectar avisos, evidencia y alternativas

**Files:** modificar `perito-ui-bridge.js`, `perito-ui-bridge.test.js`, `views/perito-review.jsx`, `simulador-app.jsx`, `e2e/perito-readiness.browser.cjs` y los e2e cuyos flujos de carga pasen a confirmar; regenerar.

- [ ] `perito-ui-bridge.js` repinta con `innerHTML`, así que el foco se pierde. Conservar el foco del botón o `summary` equivalente tras repintar (por comprobación y acción, no por posición).
- [ ] Región `aria-live="polite"` persistente, fuera del bloque repintado, que tras una edición anuncia por ID de comprobación lo resuelto, lo nuevo y cuántas quedan. Sin anuncio en el primer render, si nada cambió, ni al cambiar de especie. Función pura para comparar dos evaluaciones, con prueba unitaria. Las comprobaciones `unknown` siguen visibles.
- [ ] Conservar el enfoque de fila y el respaldo por revisión vencida. Probar fila duplicada y fila retirada → foco en la lista.
- [ ] Asesor y Morphing: usar `diffRecipeRows` y la misma lista de cambios de la revisión. El asesor conserva sus validaciones, `data-testid` y texto «Antes → después»; no se añade otra confirmación. Morphing muestra el diff antes de su botón.
- [ ] Reemplazos: con borrador no vacío y receta distinta, el diálogo de confirmación existente muestra **Reemplazar borrador**, el diff y «No se podrá deshacer: el historial de este borrador termina.» Aplica a Bodega, optimizador rápido, generador, receta inversa, «Usar esta receta» y ensayo; recetario e importación JSON pasan al mismo diálogo. Un solo diálogo por acción: Limpiar y promoción conservan el suyo. Con borrador vacío o receta idéntica no se pregunta. Cancelar no cambia especie, bloqueos ni pestaña.
- [ ] Mantener ranking, comparación, sensibilidad y etiquetas de evidencia.

**Salida:** a 360 px y en escritorio, solo con teclado, se llega al campo señalado, se vuelve a la revisión, se identifica lo pendiente y se cancela o aplica. Sin desborde horizontal, pérdida de foco ni escrituras de inventario.

## Fuera de la entrega técnica

- **Prueba con operadores:** cinco sesiones, con versión previa (`b855c00`) y versión nueva, alternando el orden. Metas piloto: 4 de 5 sin ayuda, cero borradores perdidos, 30 % menos de tiempo mediano para ubicar el campo. Medir aparte el tiempo de revisión. No bloquea la implementación porque la versión previa se puede servir desde su commit.
- **Fusión y despliegue:** decisión humana. Las tareas 1 y 2 salen juntas; la 3 se puede retener porque sus commits son posteriores y separados.
- **Reversión:** si una edición pierde datos o aplica un resultado vencido, revertir los commits de la tarea afectada, ejecutar `node build.js` y conservar las pruebas que lo reproducen.
- **Límite:** no hay corpus de lotes medidos. Esta entrega no mejora ni valida la exactitud del modelo.
