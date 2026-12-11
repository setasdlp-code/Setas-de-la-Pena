# ADR-0012: Modelo de EB `eb-heuristic-8` a `-17` — cambios sin corpus de campo

Status: Accepted (parcial; ver «Pendiente»)
Date: 2026-12-09
Amends: ADR-0004, ADR-0007 (ver sus notas)

## Contexto

La EB que predice `analyze()` (`substrate-analysis.js`) es una heurística que
interpola entre `eb_baseline` y `eb_optimal` por C:N y N, con penalizaciones
multiplicativas. Defectos probados antes de estos cambios: catálogo de eryngii
contradicho por la KB, `supplementation_max` con dos funciones (tope de ingredientes y
umbral de autoclave), castigo de suplemento con escalón (50 % de salvado superaba a
20 %), pino fresco prohibido con EB 47 % y presente en el Escenario recomendado,
porcentajes sin normalizar, yeso al 30 % sin efecto, pH estimado como promedio lineal
que castigaba la EB, y piso plano sin marca.

El repositorio tiene **0 lotes con `ebReal`**: `perito:regression` sale con código 1
(`NO_CORPUS`). Ninguno de estos cambios se puede validar contra campo.

**Todo cambio de este ADR que mueve EB o ranking está «no validado con corpus de campo».**
El corpus sigue siendo requisito para afirmar que el modelo predice mejor en Tenjo.

## Decisión

Se aplican los cambios uno por uno, cada uno con su `EB_MODEL_VERSION`, sus pruebas y
sus compuertas: benchmark de literatura contra `main` auditado `dba6d399` (ningún
tratamiento empeora más de 5 EB sin justificación), `perito:drift` y paridad de
flujos reales (`flow-parity-report.js`, ruta `runHybridRecipeSearch` →
`searchScenarios`) contra la línea base y la revisión previa.

Línea base `dba6d399`: error medio 10,0 EB, máximo 18,0, 2 de 4 tratamientos dentro de
banda (solo shiitake, n = 4: señal débil, no sustituye al corpus).

| Versión | Cambio | Fuente / tier | Efecto medido |
|---|---|---|---|
| (sin versión) | `autoclave_threshold`: separa el umbral de autoclave del tope de suplemento; vale `supplementation_max` si falta. `scoring.js` actualizado (hash en `scoring-integrity.test.js`) | diseño | Paridad exacta (0 de 64 corridas) contra `dba6d399` y la revisión previa |
| 8 | B1: catálogo de eryngii según la KB: C:N 25–40 (ideal 28,6), N 1,2–1,8 (ideal 1,5), tope 55 %, `autoclave_threshold` 25 % | `pleurotus_eryngii.md:32`; Li 2024 (Tier 2), N Tier 3 | Con los rangos anteriores, separar tope y umbral no cambia EB, riesgo, tratamiento ni seguridad (20/25/25,1/26/40/55 %). Deriva solo en eryngii (32 de 64 corridas) |
| 9 | B2: N máximo de orellana gris 2,0 → 1,5 % | `pleurotus_ostreatus.md:49`; Bellettini 2019 | 10 presets de gris −0,2 a −5,7 EB; 16 de 64 corridas, tratamiento recomendado de gris cambia (thermal → cwlp) porque cambian las recetas |
| 10 | C1: ingrediente `inhibitory` (aserrín de pino fresco) → EB 0, `blockedBy`, descarte `ingredient_inhibitory:<id>` en Escenarios | `substrate_library.md:178`; Tier 3 | **44 de 64 corridas tenían Escenarios con pino fresco en el ranking** (p. ej. 23,7 % de pino, puntuado «good»); `best` cambia en 1 y `recommended` en 5 |
| 11 | C0a: composición normalizada a base 100 (el ×0,95 por balance fuera de 95–105 se conserva) | sin constantes | Paridad exacta (0 de 64) contra la revisión previa |
| 12 | C5b: exceso de yeso (> 2 %) y carbonato (> 1 %) resta 1 % de EB por punto | dosis: `supplementation.md`; pendiente **Tier 3** | 23 presets con aditivos sobre la dosis bajan 0,3–7 %; 13 `best` cambian |
| 13 | C6: melena sin castigo de digestibilidad | `hericium_erinaceus.md:68,148` | solo melena (+2 a +4 EB) |
| 14 | C7: `ebAtFloor` (marca; EB igual) | peritaje §2 | sin cambio de EB |
| 15 | C2: semirrango asimétrico en C:N y N (exponente 1,5 y pesos 0,6/0,4 intactos) | lógica interna | Benchmark: error medio 10,0 → 9,6; 64 de 64 corridas con deriva, 33 `best` cambian |
| 16 | C4: curva de dosis `supplementDoseFactor(s, smax) = clamp(1 − 0,15 (s − smax) / (0,5 smax), 0,45, 1)` **sustituye** el ×0,85 fijo; continua en el umbral | dirección: `supplementation.md:49-61`; pendiente y suelo **Tier 3** | Presets con 33–50 % de suplemento: factor 0,62–0,82 (antes 0,85); 36 de 64 corridas con deriva, 18 `best` cambian |
| 17 | C5: `phSource` (`estimated`/`measured`); con pH estimado `phF = 1` y aviso `phEstimateOutOfRange`; `analyze(..., { phMeasured })` conserva la fórmula | peritaje §3 | Benchmark: error medio 9,6 → 10,2 (roble +1,3 y +0,9; dentro del límite). Paridad: 22 de 64 corridas con deriva, 2 `best` cambian |

Propiedades de `analyze()` en `analyze-properties.test.js`; los defectos aún abiertos
quedan como `todo` (C3).

## No aplicado (decisión explícita)

- **C3** (colapso en el lado bajo de C:N): el único dato que lo calibraría es Xu 2020
  (T1: C:N 37,7 → 50,5 % frente a 54,8 %), pero la KB no trae la receta por ingrediente
  de T1/T4/T6, así que no se puede codificar en el benchmark ni fijar el ancho.
- **Desviación del plan:** C5 no excluye aditivos del promedio de pH, porque el Perito
  propone correcciones minerales a partir de ese promedio (`perito-ph-mineral.test.js`).
  Por eso la fuente se llama `estimated`, no `estimated_base`.

## Aplicado después, con aprobación del dueño (cambios de `scoring.js` y catálogo)

No mueven la EB de `analyze()`, así que `EB_MODEL_VERSION` sigue en `eb-heuristic-17`.
Etiqueta: **no validado con corpus de campo**. Hash de `scoring.js` y nota en ADR-0004
actualizados.

| Cambio | Efecto medido |
|---|---|
| Compuertas con `applyToSpp` (`perito-drift-report.js`, `flow-parity-runtime.js`): leen el catálogo como la interfaz | `species-targets.js:59` ya daba a reishi pH 4,2–5,3 y humedad 67 en la interfaz |
| C0b: `detectSeverity` usa `suppEffectiveP` frente a `autoclave_threshold` (`scoring.js`, `recipe-optimizer.js`) | Paridad 0 de 64 corridas con deriva |
| C5 en `scoring.js`: con `phSource === 'estimated'` el pH no penaliza `scoreRisk` y `assessSeverity` lo cuenta como aviso; las marcas `phLow/phHigh` de `detectSeverity` se conservan (alimentan las tarjetas ↑pH/↓pH) | Paridad vs C0b: 31 de 64 corridas con deriva (gris 16, melena 4, rosa 3, shiitake 8); `best` cambia en 10 y `recommended.0` en 10. Presets: `reishi_especialista` 49 → 76 («good»), `bodega_blanca` 55 → 65 |
| B3: reishi pH 4,2–5,3, humedad 65–70 (ideal 67 %) | `ganoderma_lucidum.md:65-66`; medio Tier 3. Sin el pH informativo habría bajado `reishi_especialista` a «critical» por un artefacto de estimación |
| B5: los 13 ingredientes «Valor sin diferenciar» llevan `compositionStatus: 'estimated'` | EB de `analyze()` igual (prueba dedicada); paridad de flujos vs revisión previa 0 de 64. Cambian las tarjetas del Formulador: con un ingrediente así, las de composición salen sin ajuste aplicable («Composición estimada: revisar sensibilidad…») |
| Diagnóstico y Perito: pH estimado como aviso rotulado «(sin medir)»; se muestran `blockedBy` y `additiveExcess`; `ebAtFloor` se oculta si hay bloqueo | Solo texto; sin hash |
| Workbench: sin autoclave rige `autoclave_threshold` sobre la suplementación efectiva; con autoclave, el tope | Solo afecta a especies con ambos valores distintos (eryngii) |
| B4: `paramProvenance` en `SPP` (blanca, enoki, nameko: `sin_ficha_kb`; melena EB: `sin_fuente`; rosa pH: `en_conflicto_con_kb`) y aviso en el diagnóstico | Sin cambio de valores. Gris no se marcó: no se verificó qué parte de su EB carece de fuente |
| A6: `historicalEB` (Formulador) usa el pool y la media de `weightedCalibration` (los mismos de los Escenarios) vía `calibrationPool`; conserva su forma de retorno y el peso `min(0,65, similitud · n/(n+5))` | Cambio de comportamiento **solo con historial y receta activa**: un lote lejano (similitud < 0,55) deja de promediarse con uno cercano (caso de prueba: media 65 → 90, peso 0,20 → 0,17). Sin lotes no cambia nada (0 lotes hoy). Sin receta activa se conserva la media simple |
| A4: métrica de orden dentro de estudio y entrada Xu 2020 (`useInMetrics:false`) | Orden: 1 de 3 pares (el modelo invierte eucalipto 80/20 frente a roble 80/20 de El Sebaaly 2024) |

`phMeasured` sigue sin uso en producción: ningún llamador lo pasa.

La composición de `dynSpawn` queda normalizada a base 100 con C0a (el spawn se calcula
sobre la receta normalizada); no hay cambio de EB por ello.

## Diferido

- **A5, resto:** `describePeritoEvidence` ya existe una sola vez (`simulador-app.jsx`; el bundle
  se genera), y `perito-evidence-display.test.js` lo ejecuta. Solo falta mostrar
  `historicalEvidence`/`supportingEvidence` dentro del Formulador (hoy salen en el panel del
  generador de Escenarios): cambio de interfaz sin efecto numérico, pendiente de diseño.
  `perito-scenarios-bridge.js` ya lee `localStorage` dentro de `try/catch`; no se cambió.
- **`phMeasured`:** cableado solo en `peritoContextFor` (análisis de la receta de un Lote, con `lote.phMedido`). El Formulador no lo recibe: diseña antes de mezclar y no hay medición.
- **C3, B6:** ver «No aplicado».

## Verificación de cierre (rama fusionada con `main`)

Unit 2385 y gates 19 en verde; benchmark: error medio 10,2 (base 10,0), máximo 18,0, 2 de 4
en banda, dentro de los límites; paridad de flujos vs revisión previa 0 de 64 corridas con
deriva (vs `dba6d399` 64 de 64, esperado); `check_kb_sync` 0; `perito:regression` sale 1
(`NO_CORPUS`). Todo lo anterior está **no validado con corpus de campo**.

## Consecuencias

- Las cifras de EB cambian entre revisiones: los pronósticos congelados en lotes
  (`eb-forecast-record.js`) citan `modelVersion`, de modo que cada lote sabe con qué
  versión se hizo.
- Los Escenarios de eryngii, gris y los que pasaban por pino fresco se reordenan.
- Pendientes de pendiente/suelo Tier 3: C4 (0,15 y 0,45) y C5b (1 % por punto).
- `perito:regression` seguirá saliendo con código 1 (`NO_CORPUS`) hasta que haya lotes
  con `ebReal`; entonces estos cambios se evalúan contra campo y los que empeoren se
  revierten.
