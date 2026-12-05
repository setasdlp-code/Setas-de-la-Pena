# Peritaje de scoring y ranking del Perito (2026-12-05)

Alcance: `scoring.js`, `perito-scenarios.js`, `formulador-best.js` y los adaptadores de `searchScenarios` (`runHybridRecipeSearch` en `simulador-app.jsx`, `perito-scenarios-bridge.js`, `perito-workbench-worker.js`). Solo lectura: no se modificó código.

Método. Cada cifra sale de ejecutar `runHybridRecipeSearch` con `calcTreatment`, `SetasScoring` y `SetasPeritoScenarios` definidos como en `formulation-consistency.test.js`. Se cubren las 9 especies de `SPP`, los perfiles `produccion`/`premium`/`rescate` y la búsqueda sin Bodega, salvo donde se indique otra cosa. Se midió sobre el árbol actual (HEAD `a1bcc97`, que incluye `10ca244` "Rangos de EB por especie alineados a la KB" y el carbonato de semillas al 1 %). Tras ese cambio se repitieron las pruebas de los hallazgos 1, 2 y 3 y dieron los mismos números. El hash de `scoring.js` sigue siendo `3e0952e9…` y coincide con el de referencia.

Los scripts de reproducción están en `/tmp/claude-0/s/268501111276/scratchpad/` (`e9.js` a `e16.js`). Son temporales; el hallazgo 4 se comprobó con `e14.js`.

Marca: **[BLOQ]** = la corrección toca `scoring.js` (bloqueado por hash, ADR-0004; requiere aprobación humana). **[libre]** = solo `perito-scenarios.js`, el adaptador o `formulador-best.js`. Aun así, toda corrección que cambie el ranking exige `npm run perito:regression` y declararse "no validada" (no hay corpus), según AGENTS.md §4.

## Resumen

| # | Hallazgo | Impacto medido | Archivo | Toca scoring.js |
|---|---|---|---|---|
| 1 | `recommended`/`best` salen del frente de Pareto y no ven `status`/`score` | con receta completa, 10 de 45 Escenarios recomendados son `critical` (5 de 9 especies); `best` queda bajo el tope en 2 de 9 | perito-scenarios.js:1783, 1840, 1874 | no |
| 2 | Con receta vacía (todos los llamadores de la app) `recommended` salta Pareto y beam | `recommended[0] ≠ ranked[0]` en 22 de 22 casos; puntúa menos en 11; fuera de Pareto en 20 | perito-scenarios.js:1840; simulador-app.jsx:5793 | no |
| 3 | Empate exacto en el tope de `ranked` se resuelve por orden alfabético de la receta | empate ≥2 en 18 de 22 casos; `ranked[0]` cambiaría en 14 | perito-scenarios.js:1357 | no (ideal: [BLOQ] para quitar el redondeo del score) |
| 4 | Banda EB mostrada ≠ banda de `analyze()` | desfase hasta ~6 puntos de EB en los extremos de una receta con penalizaciones | scoring.js:248 | **[BLOQ]** |
| 5 | `ebWarn` usa `suppP` en lugar de `suppEffectiveP` (ya conocido) | 0 Escenarios cambian hoy (0 de 5 812), defecto latente | scoring.js:442 | **[BLOQ]** |
| 6 | El Pareto usa EB teórica; el score usa EB calibrada | 0 hoy en `runHybridRecipeSearch` (no pasa historia); activo en el puente | perito-scenarios.js:1064 vs scoring.js:173 | no |
| 7 | Dimensiones constantes y factores contados varias veces | 18 % del peso del score es constante en el buscador | scoring.js:211 | **[BLOQ]** |
| 8 | Costos: FIFO a 1 kg seco y etiqueta `catalog` | con lote de 30 kg seco solo 5 de 12 de `ranked` se conservan y cambia el top-1 | perito-scenarios.js:1304 | no |
| 9 | Adaptadores divergentes del mismo motor | topes, historia, stock y modelo de análisis distintos entre llamadores | simulador-app.jsx:2356; perito-scenarios-bridge.js; perito-workbench-worker.js | no |
| 10 | Casos borde: `applyForceLowRisk`, `detectSeverity`, tipos, umbrales | ver detalle | varios | `detectSeverity` **[BLOQ]** |

## Hallazgos

### 1. `recommended` y `best` ignoran el score y el status (perito-scenarios.js:1783, 1840, 1874)

`viable` filtra solo por `dimensions.safety.score >= 60`. El frente de Pareto usa `safety`, `cn`, `eb` y `cost`. `weightedUtility` usa solo dimensiones. Ninguno ve el tope por severidad de `scoreRecipe` (criticals: tope 55 menos 30·severidad), así que un Escenario `critical` puede ser no dominado.

Caso concreto (nameko, receta base = `ranked[0]`): un Escenario con pH 6,65 sobre un máximo de 6,5 recibe `phHigh` y un `critical`. Su score es 52 y su seguridad 87 (`approved`). Aparece en la posición 3 de 5 de `recommended`, mientras el pool tiene 157 candidatos no críticos.

Con receta completa (9 especies, `ranked[0]` como base):
- 10 de 45 recomendados son `critical`, en 5 de 9 especies: shiitake 43 y 49, lions_mane 52, enoki 55, nameko 52, y reishi todos.
- 22 de 45 puntúan menos que la receta base.
- `best` puntúa menos que la base en 2 de 9, y menos que el mejor score del pool en 2 de 9. En nameko `best` es 88 frente a 92.
- `recommended` no incluye la receta base ni lo advierte, porque `pool` la excluye del Pareto.

`ranked` no sufre esto: los 12 primeros tienen 0 críticos salvo en reishi, donde todo es crítico. El frente sí los contiene (209 de 758 Pareto en las 22 combinaciones).

Corrección mínima [libre], en `searchScenarios`:
```js
const nonCrit = viable.filter(c => c.evaluation?.status !== 'critical');
const viableForFront = nonCrit.length ? nonCrit : viable;
```
Usar `viableForFront` para calcular `pareto`. Medido: cambian 5 de 45 posiciones de `recommended` (11 %), en 4 de 9 especies (shiitake, lions_mane, enoki, nameko); el top-1 no cambia en ninguna. En reishi no cambia nada porque todo es crítico. Añadir `score` como objetivo extra no sirve: solo cambia 1 de 45 y deja 10 críticos.

Esto cambia el orden de Escenarios, así que requiere aprobación (ADR-0004).

### 2. Con receta vacía, `recommended` no es el Pareto (perito-scenarios.js:1840)

`rawTotal < 99` marca `isPartial = true` aunque no haya ingredientes anclados. Si hay ≥3 semillas estructurales permitidas, `poolToRecommend` pasa a ser `coformPool` (solo semillas `s#`, sin beam, fuera del frente). Esa es la ruta de todos los llamadores de la app: `recipe: []` en "Calcular", `loadOptimal`, `optimalAn` y "Formular con Bodega" (simulador-app.jsx:5707, 5783, 7161, 13969).

Medido (22 especie×perfil): `recommended[0] ≠ ranked[0]` en 22, con menor score en 11 y fuera del Pareto en 20. Con Bodega gris: 85 frente a 87.

`formularConStockBodega` (simulador-app.jsx:5793) toma `recommended` primero y `ranked` después. Por eso carga una receta distinta de la que muestran `loadOptimal` y `optimalAn` (que leen `ranked[0]`) y puede ser peor.

Corrección mínima [libre]: definir `isPartial` con `partialRecipe.length > 0`, o hacer que "Formular con Bodega" lea `ranked[0]` como `loadOptimal`. La segunda es solo del adaptador y no toca el motor.

### 3. Empates: determinista, pero arbitrario (perito-scenarios.js:1357)

`scoreRecipe` redondea el score a entero. `candidateSort` ordena por score, luego utilidad, luego `canonicalRecipeKey.localeCompare`. En 18 de 22 casos hay ≥2 candidatos con score y utilidad idénticos en el tope (hasta 27 empatados), y se resuelve por el nombre alfabético de los ingredientes.

Si el desempate fuera costo ascendente y luego EB descendente, `ranked[0]` cambiaría en 14 de 22. En gris el top-1 es $636 con EB 129,6 y el más barato de los 27 empatados es $469 con EB 129,8. En `ranked` hay 4 empates adyacentes score+utilidad de 11.

Causa de fondo: `scoreCost` por escalones (<800 COP son 100 puntos) hace que no importe pasar de $636 a $388 (scoring.js:46). El Pareto sí ve ese costo continuo, la clasificación no.

Corrección mínima [libre]: añadir `an.cost` ascendente y `an.eb` descendente antes de la clave en `candidateSort`/`utilitySort`. Idealmente se quitaría el `Math.round` del score ([BLOQ]).

`localeCompare` sin locale no diverge hoy: se probó con `en`, `es`, `sv`, `da`, `de` y orden por unidad de código, y todos dan el mismo orden de los IDs actuales (solo `bagazo_caña` y `cascara_maní` tienen caracteres no ASCII).

### 4. La banda mostrada no refleja las penalizaciones (scoring.js:248)

`buildUncertainty` usa `±max(15, 20 %)` en confianza baja. `analyze()` calcula `ebLow`/`ebHigh` con un CV de 18 % a 50 % que crece con pH, aireación, digestibilidad, incompatibilidades, suplementación y Trichoderma. El JSX documenta que se muestra la de scoring (`ebBandFor`, simulador-app.jsx:1888).

Casos (paja_trigo 80 + salvado_trigo 20, gris): mostrada 73–109, analyze 75–107. En una receta con penalizaciones activas: mostrada 43–73, analyze 37–78. Con Trichoderma el CV de `analyze` es 0,50 y la banda mostrada sigue en ±20 %.

Corrección mínima [BLOQ]: `halfWidth = max(…, ebHigh − eb)` de `analyze()` como piso cuando hay penalizaciones. Cambia lo que se muestra, no el ranking. Es la brecha de ADR-0007 de "ancho no calibrado".

### 5. `ebWarn` usa `suppP` (scoring.js:442)

Uso de `suppEffectiveP` en el resto del módulo (scoring.js:71, 97, 301). Receta paja_trigo 70 + paja_soya 25 + salvado 5: `suppP` es 5, `suppMedP` 25, `suppEffectiveP` 20 (igual al máximo de la especie) y `ebWarn` da `true`, cuando la regla `suppEfectiva < máx − 3` lo apagaría.

Impacto en ranking: 0 Escenarios cambian (0 de 5 812 candidatos del pool, 1 448 de ellos con suplemento "medio"). Un `ebWarn` solo baja el tope a 88, y esos candidatos ya no llegan al pool. Corrección: `(Number.isFinite(an.suppEffectiveP) ? an.suppEffectiveP : an.suppP)`. [BLOQ]

### 6. Pareto con EB teórica y score con EB calibrada (perito-scenarios.js:1064 frente a scoring.js:173)

`objectiveVector.eb = an.eb / sp.eb_optimal`. `scoreYield` usa `resolveCalibration` (EB mezclada con historia). `runHybridRecipeSearch` nunca pasa `historyCalibration` ni `blendedEB`, por lo que ahí ambos coinciden y el impacto es 0.

`perito-scenarios-bridge.js` sí pasa historia por candidato (línea 135) y ahí divergen. Demostración sintética con la historia a favor de B: A teórica 90,9 y B 80,0; con historia A 70,8 y B 93,0. El objetivo Pareto sigue dando A 69,9 y B 61,5, es decir el orden contrario al del score. Corrección [libre]: leer `evaluation.calibration.eb` en `objectiveVector` cuando exista.

Ligado a esto: `rankingConfidenceScore` (scoring.js:231) da 90 si `recentN >= 20` y `sim >= 0.8` y entra en la utilidad (peso 0,12), mientras la banda pública se limita a `medium` (ADR-0007). El mismo dato produce dos veredictos de confianza distintos. Con `historyCalibration` fuerte la utilidad sube hasta unos 3,4 puntos.

La confianza de la banda siempre queda en `medium`: `buildUncertainty` ya no devuelve `high`. El texto de SKILL.md y de ADR-0007 que dice que alcanza `high` está desactualizado.

### 7. Dimensiones constantes y doble conteo (scoring.js:211)

En la ruta `runHybridRecipeSearch`:
- `breakdown.stock`, `massBalance` y `confidenceScore` son constantes (100, 100, 50) en todo el pool. Con `useStock` los ingredientes fuera de stock se rechazan antes por `constraintFailures`, y sin `useStock` el stock es `unconstrained`. Son 0,10 + 0,08 = 18 % del peso del score que no discrimina. `novelty` también es constante (100), porque `history: []` (simulador-app.jsx:2373).
- Consecuencia del novelty constante: 757 de 862 candidatos (gris) se clasifican `experimental`, y los 5 `recommended` también. `classifyScenario` y el relleno por tipo de `selectRecommended` quedan sin efecto.
- Un mismo factor se cuenta varias veces: Trichoderma baja `risk` 35 puntos, `treatment` a 10, activa el tope crítico y `blocked`; el exceso de suplementación va a `risk`, `treatment` y `blocked`; el pH va a `nutrition` (0,15), a `risk` y al tope crítico; C:N va a `nutrition`, a la severidad y a dos objetivos de Pareto (`cn` y agronomía). `safety` entra en score, en utilidad (0,30) y en Pareto. No se midió el efecto en el orden: es redundancia estructural, no un error numérico.
- `scoreTreatment` da 95 a una receta que requiere autoclave con suplemento ≥ máx frente a 65 sin autoclave (scoring.js:99). 92 de 11 626 candidatos y 22 de 216 de `ranked` lo reciben. Es un incentivo a necesitar autoclave, mientras `formulador-best` marca "requiere autoclave (no habilitado)".
- `objectiveVector.moisture` es código muerto: lee `an.moisture`/`an.humidity` y `analyze()` solo devuelve `moistureTarget`, por lo que `moistureMeasured` es siempre `false`.

Corrección: es cuestión de pesos y estructura de `scoring.js` [BLOQ]; no se propone sin corpus.

### 8. Costo: FIFO a 1 kg seco y fuente mal etiquetada (perito-scenarios.js:1304)

`evaluateScenario` reemplaza `analysis.cost` por el FIFO (físico más compra a precio de catálogo). Lo hace con `context.batchDryKg`, que ningún adaptador define, así que se costea siempre un lote de 1 kg seco. `scoreRecipe` nunca recibe `ctx.realCost`, de modo que `costDetail.source` sale `catalog` aunque el valor sea FIFO.

Receta 79/20/1 con lotes pequeños (paja 40 kg a $100, salvado 3 kg a $300): con `batchDryKg` 1 y 5 el costo es $163 `physical`; con 30 es $761 `mixed` y cobertura 88,8 %. Búsqueda con Bodega limitada, inyectando `batchDryKg: 30`: solo 5 de 12 de `ranked` coinciden y el top-1 cambia ($113 físico frente a $170 mixto). El pool pasa de 85 a 111 candidatos permitidos.

`formulador-best.annotateCandidate` repite el costeo con el mismo 1 kg (llama a `calculateFifoRecipeCost` sin lote), mientras `bagsCovered` y `shortfall` usan el lote real. Además ordena por `an.eb` teórica y muestra la banda calibrada (`uncertainty.eb`).

Corrección [libre]: pasar `batchDryKg` del lote planeado en `context` desde `runHybridRecipeSearch` y en `annotateCandidate`.

### 9. Adaptadores divergentes del mismo motor

| | `runHybridRecipeSearch` (JSX) | `perito-scenarios-bridge.js` | `perito-workbench-worker.js` |
|---|---|---|---|
| Historia en el score | no | sí, por candidato | no |
| `stockIds` al score | solo con `useStock` | siempre (`context.stockIds`, `stockKgById`) | solo con `useStock` |
| `analyze` | con clase por candidato y `spp` | sin `spp` por candidato | modelo simplificado propio |
| Topes | incluye `KB_ADDITIVE_MAX_PCT` (CaCO₃ 1, yeso 2) | solo topes por rol (aditivo_ph 8 %) | ninguno |
| Tratamiento | `calcTreatment(an, key, spp)` | `calcTreatment(an, key)` | ninguno |

Consecuencia: la misma receta con 5 % de carbonato es válida en el puente y se rechaza en el JSX. En el puente, además, con `useStock = false` y lotes presentes, el score penaliza por stock inexistente.

El worker no está cargado desde ningún `<script>` fuera de sus tests y de `__harness.html`. Su `analyze` usa `eb = baseline + suppP·1,5` y `trichoderma = suppP > máx + 8`, otra definición distinta de `substrate-analysis.js`. Si se activa, rankea con otro modelo.

### 10. Casos borde y umbrales

- `applyForceLowRisk` (perito-scenarios.js:1367–1370): si ningún candidato supera `riskScore ≥ 30`, devuelve todos. Reproducido con un score de stub: `forceLowRisk: true` y `ranked` completo con `riskScore` 20. En el catálogo real no se dispara (mínimo 40 en `produccion`, 80 en `rescate`). Corrección: devolver `[]` y diagnosticar `rejectionReasons`.
- `detectSeverity` (scoring.js:426): `sp.cn_optimal.max` y `sp.n_optimal.min` se leen sin guardas. Con una especie sin `n_optimal`, `analyze()` funciona (EB 82,2) y `scoreAn` lanza `Cannot read properties of undefined (reading 'min')`. `analyze` documenta que tolera parámetros incompletos. [BLOQ]
- Receta vacía: `analyze([])` devuelve `null`, `evaluateScenario` marca `analysis` y la búsqueda `local` devuelve `best = baseline` con `allowed: false`. No falla, pero `best` apunta a un baseline inutilizable. Especie sin `ph_optimal`: funciona (pH neutral 50). Stock vacío con `useStock`: devuelve `noStock` correcto.
- Umbrales duplicados con valores distintos: seguridad 45 (beam y `formulador-best.SAFETY_MIN`), 50 y 60 (`classifyScenario`), 60 (`viable`), 80 y 60 (`approved`/`review`); `forceLowRisk` 30; `n >= 3, sim >= 0.6` y `recentN >= 20, sim >= 0.8` repetidos en `buildUncertainty` y `rankingConfidenceScore`. Conviene un único módulo de constantes.
- `beam`: `evaluation.allowed && safety >= 45` se aplica antes de Pareto, pero `ranked` sí incluye candidatos fuera del frente (193 de 264 `ranked` no están en `pareto`). No es un fallo, pero hay que decirlo en la UI: "Pareto" y "ranked" no son la misma lista.

## Propuesta para cerrar las brechas abiertas de ADR-0007

Existe `ground-truth-regression.js` (`evaluateFixture`, `summarizeFixtureRun`, solo `meanAbsErrorEB` y `maxAbsErrorEB`) y `historical-calibration.js` (`weightedCalibration`, `bitacoraAsTrialRows`, `assessHistory`). No existe `ground-truth-fixtures.json`; el `.example` es ilustrativo. Sin corpus, nada de esto valida: se entrega como arnés y la banda sigue "no validada".

1. **Corpus held-out sin datos nuevos.** Construir fixtures desde Bitácora con `bitacoraAsTrialRows` (solo filas `eligible`, ya con `ebReal` verificado, receta, especie y `fecha`). Ordenar por `fecha`. Cada fila se predice con los lotes anteriores (rolling-origin / leave-one-out), nunca consigo misma. Esto evita el defecto actual: `h.sd` sale del mismo pool que `meanEB`.
2. **Dos predictores, mismo corpus.** Para cada lote: (a) `analyze().eb` teórico; (b) `weightedCalibration` + `resolveCalibration` con solo lotes previos. Reportar el MAE de cada uno por separado: si (b) no mejora a (a) con n real, la historia no justifica estrechar la banda.
3. **Cobertura de la banda.** Para cada predicción sacar `uncertainty.eb.{low,high}` de `scoreRecipe` y medir el porcentaje de `ebReal` dentro. Añadir a `summarizeFixtureRun` los campos `coverage`, `n`, `meanWidth` y `meanAbsErrorEB`, por especie y global. Umbral explícito, por ejemplo cobertura ≥ 0,8 con n ≥ 20 por especie (valor a decidir con Sebastián, no inventado aquí). Con n < 20 la salida debe ser "insuficiente", no un número.
4. **Ancho calibrado.** Reemplazar `1,5·sd` por el cuantil empírico de |error| del held-out (conformal sencillo: `halfWidth` = cuantil 0,8 de los errores absolutos de lotes previos similares). Esto cambia `scoring.js` [BLOQ] y debe ir tras el paso 3. El piso heurístico (±20 %) se mantiene mientras no haya cobertura medida.
5. **Mostrar cobertura y error.** `buildUncertainty` ya devuelve `validation: 'unvalidated'`. Cuando el arnés dé cobertura y error con n suficiente, añadir `validation: { coverage, mae, n, heldOut: true }` junto a la etiqueta y mostrarlo en `ebBandFor`. Hasta entonces la etiqueta no puede subir de `medium`.
6. **Criterios restantes.** El emparejamiento categórico (especie/cepa/familia/proceso/envolvente) es un filtro previo a `weightedCalibration`, no un cambio de score. La detección de "sin cambio de material/proceso" no tiene fuente de datos; documentar como brecha y excluir lotes cuyo `fecha` cruce un cambio registrado de proveedor o de proceso si algún día existe.
7. **Compuerta.** `npm run perito:regression` ya falla (código 1) sin corpus. Extenderlo con `coverage` y comparar contra la base, de modo que el cambio del paso 4 solo se acepte si la cobertura medida mejora sin ensanchar la banda más de una tolerancia fijada de antemano.

Fuera de ADR-0007 pero mismo arnés: usar el corpus para decidir si el orden de Escenarios mejora el EB real, nunca para reajustar pesos del score sin aprobación (ADR-0004).

## Orden sugerido

1. [libre] Hallazgos 2 (usar `ranked[0]` en "Formular con Bodega"), 1 (excluir críticos del frente), 3 (desempate por costo y EB) y 8 (pasar `batchDryKg`). Ninguno toca `scoring.js` y los tres primeros cambian el orden de Escenarios, por lo que requieren aprobación y la declaración de "no validado".
2. [libre] Hallazgos 6 y 10 (`applyForceLowRisk`), y unificar los adaptadores (9).
3. [BLOQ] Hallazgos 4, 5, 7 y `detectSeverity`: solo con aprobación humana y tras el corpus del ADR-0007.
