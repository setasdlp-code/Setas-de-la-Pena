# Setas OS — arquitectura esencial para onboarding

Este documento reúne los contratos que hay que conocer antes de tocar Setas OS, especialmente si es la primera vez que se abre este repositorio (humano o asistente de IA). Cada punto fue verificado contra el código real en `field-os-simulador/setas-os/` — no es una descripción aspiracional.

## 1. Navegación: `module` + `simTab` + `bitSubtab` son la única fuente de verdad

El shell (`Setas OS v5.dc.html`) es dueño del estado de navegación. Tres campos:

- `module` — módulo principal del shell.
- `simTab` — cuando `module === 'sim'`, determina la vista React activa: Formulador, Recetario, Bodega, Preparar mezcla, Bitácora, etc.
- `bitSubtab` — dentro de Bitácora, determina Lotes, Seguimiento, Cosechas u otra subvista válida.

El componente React (`simulador-app.jsx`) mantiene estados locales `tab`/`bitTab` porque necesita renderizarlos, pero son **espejos** del estado canónico del shell. Una interacción del usuario dentro de React nunca debe cambiar solo esos estados locales — siempre debe notificar al shell.

`navigation-state.js` es el contrato único de la representación pública de la vista: normaliza aliases históricos (`camaras`, `iot`, `telemetria`, `optimizar`), conserva otros parámetros de URL y escribe solo vistas conocidas. El query `view` permite enlaces y el historial del navegador; no sustituye `module`/`simTab`/`bitSubtab` como dueño de estado. El shell y React deben leerlo con `SetasOSNavigation.readLocation(...)`, escribirlo con `SetasOSNavigation.navigate(...)` y reaccionar a `popstate`.

Patrón correcto:

```js
const applyTab = t => { setTab(t); return t; };
const goTab = t => {
  const next = applyTab(t);
  window.SetasOSNavigation.navigate(window, next);
  if (typeof props.onTabChange === 'function') props.onTabChange(next);
};
```

Código correcto al cargar una receta:

```js
const loadR = recipe => {
  setRecipe(recipe.recipe);
  setSKey(recipe.sKey);
  goTab('formular');       // notifica al shell
};
```

Código incorrecto (bug real encontrado y corregido en la auditoría de agosto de 2026):

```js
const loadR = recipe => {
  setRecipe(recipe.recipe);
  setSKey(recipe.sKey);
  setTab('formular');      // BUG: el shell no se entera
};
```

La versión incorrecta cambia lo que React muestra pero deja al shell creyendo que sigue en la pantalla anterior — el resultado típico es contenido de Formulador con breadcrumb/rail/pestaña contextual de Recetario.

La misma regla aplica a Bitácora — usar `goBitTab('bit_ficha', true)`, nunca `setBitTab(...)` directo. Los valores válidos de `bitSubtab` son exactamente `bit_dash`, `bit_bolsas`, `bit_cosechas`, `bit_comparador`, `bit_ficha` — no inventar nombres nuevos (otro bug real: un `setBitTab('bit_lote_detalle')` a un estado inexistente dejaba la pantalla en blanco).

**Regla de revisión de PRs:** si un handler de navegación en `simulador-app.jsx` contiene `setTab(...)` o `setBitTab(...)` directo, debe justificarse como sincronización interna (efecto reaccionando a `props.tab`), nunca como respuesta a una interacción del usuario.

## 2. `DCLogic` / `sc-if` / `sc-for`

`Setas OS v5.dc.html` no es HTML estático convencional. El contenido dentro de `<x-dc>` lo interpreta el runtime `DCLogic`: la clase `class Component extends DCLogic` mantiene `this.state` y expone al template un modelo de valores y callbacks. Las expresiones `{{ ... }}` resuelven propiedades de ese modelo; `<sc-if>` es render condicional; `<sc-for>` itera una colección; eventos como `onClick="{{ t.go }}"` reciben funciones del modelo.

```html
<sc-if value="{{ hasLotes }}">
  <sc-for list="{{ lotes }}" as="l">
    <button onClick="{{ l.open }}">{{ l.name }}</button>
  </sc-for>
</sc-if>
```

El runtime parsea el documento, genera el árbol y lo monta con React/`ReactDOM`. No editar `sc-if`/`sc-for`/`{{ }}` como si fueran Web Components o JSX real.

**Detalle práctico importante:** un `<sc-for>` puede estar correctamente conectado en la lógica (la lista existe en `render()`) y aun así no mostrar nada si su cuerpo HTML está vacío — ese fue el bug original de E2E-08 (selector de rol con `<sc-for>` sin `<button>` dentro). El selector en sí se retiró después (ver E2E_SCENARIOS.md), pero vale la pena tener este patrón de fallo presente al tocar cualquier otro `<sc-for>` del shell.

## 3. Generador de recetas: hay dos motores

- `recipe-optimizer.js` — motor legado de fuerza bruta. Sigue vivo como **oráculo de paridad** en tests (`recipe-optimizer-parity.test.js`). Que aparezca como `<script>` en el shell no significa que sea el motor que alimenta el botón "Calcular" que ve el usuario.
- `perito-scenarios.js` — motor **activo en producción**. Ruta real:

  ```
  simulador-app.jsx
      → runHybridRecipeSearch(...)
      → SetasPeritoScenarios.searchScenarios({ searchMode:'hybrid', generations:3, beamWidth:14, ... })
      → perito-scenarios.js
  ```

  Ejecuta semillas estructurales, beam search de refinamiento, restricciones, scoring compartido y ranking. También contiene la política de diversidad estructural del top de resultados (`RANKED_LIMIT = 12`, `RANKED_PER_GROUP_CAP = 3` — máximo 3 resultados por combinación de ingredientes base en el top-12).

**Regla inequívoca:** si vas a modificar el comportamiento del Generador que usa producción, el archivo correcto es `perito-scenarios.js` (y su integración vía `runHybridRecipeSearch` en `simulador-app.jsx`) — no `recipe-optimizer.js`. Modificar `recipe-optimizer.js` solo tiene sentido si se está cambiando deliberadamente el oráculo legacy o sus propios tests de paridad.

`scoring.js` es compartido entre ambos motores — evitar recrear una segunda función de scoring.

**Decisiones del Formulador.** La acción principal pide especie, balance o corrección de los críticos del Perito antes de ofrecer planificar la preparación. `mass-balance.js.balanceRecipe` reparte solo los porcentajes libres, conserva los fijados y cierra el total con reparto de centésimas; un balance imposible devuelve un error sin modificar el borrador. El balance manual entra al historial para deshacer. La evaluación de preparación usa la misma tolerancia que la API nativa.

**Vigencia y diagnóstico del Generador.** Cambiar receta, bloqueos, especie, origen, costo máximo, catálogo habilitado, precios o inventario invalida resultados y cancela el cálculo diferido anterior. `searchScenarios().diagnostics.rejectionReasons` cuenta restricciones reales de las alternativas evaluadas, excluyendo la receta inicial; una evaluación puede incumplir varias. Los conteos describen una búsqueda acotada, no prueban inviabilidad global. El máximo de costo filtra insumos en COP/kg seco; las tarjetas separan ese costo del tratamiento y muestran los objetivos de su propia composición. Pruebas: `e2e/formulator-decisions.browser.cjs`.

**Presentación del Generador.** `generator-presentation.js` transforma `ranked` antes de pintarlo, sin puntuar ni reordenar dentro de cada grupo: colapsa casi duplicados (≤1 pp de diferencia total), pone primero los Escenarios viables y agrupa en un bloque plegado los que el Perito marca `critical` o con seguridad `hold` («No ejecutar»). También marca los insumos cuyos lotes no tienen precio registrado (el costo queda subestimado) y explica una búsqueda vacía por falta de base, de suplemento o porque el tope de suplementación del perfil no deja generar ninguna semilla. Se carga como script propio desde `firebase/auth-gate.js` y `__harness.html`. Pruebas: `generator-presentation.test.js`, `generator-presentation-wiring.test.js`.

**Excepción importante:** el diagnóstico del Perito que ve el usuario (veredicto, sugerencias, "Aplicar ajuste", Auto-mejorar) sí sale de `recipe-optimizer.js` en producción: `generateOptimizer`, `applyOptToRecipe` y `createRecipeEvaluator`. Lo que es oráculo legado es solo el Generador por fuerza bruta (`runAutoOptimizer`), eliminado el 2026-11-05: queda únicamente su salida congelada en `recipe-optimizer-legacy-golden.json` para `recipe-optimizer-parity.test.js`. Para reproducir lo que ve el usuario hay que llamar a `runHybridRecipeSearch` (`simulador-app.jsx`) sobre `SetasPeritoScenarios.searchScenarios`, nunca a una copia del motor viejo: este forzaba C:N = ideal y podía devolver 0 recetas donde el Generador sí encuentra Escenarios.

**Contexto único de score del Perito.** El veredicto, el "Índice estimado" de cada sugerencia, el ΔScore de la tarjeta (`simulateSuggestionDelta`), el Morphing y Auto-mejorar puntúan con el mismo evaluador: `createRecipeEvaluator` (en el componente, `peritoEvaluate`). Para cada receta resuelve sus propios objetivos (`species-targets.js`; la clase de sustrato puede cambiar al aplicar un ajuste), toma el tratamiento recomendado, mezcla la EB con el histórico y puntúa con el mismo stock. No llamar `scoreAn` con un contexto armado a mano para mostrar un score del Perito: pasar por el evaluador. Pruebas: `perito-score-context.test.js` y `e2e/perito-score-context.browser.cjs`.

**Clase de sustrato visible.** La clase (`classifySubstrate`) decide los rangos objetivo y cruzar el umbral de suplementación (`SUPPLEMENTED_MIN_PCT`, 2 %, criterio de diseño sin fuente publicada) los cambia de golpe: en orellana, C:N 50–100 → 25–50 (Bellettini 2019). No se interpola ni se suaviza: un rango intermedio no tendría fuente (ADR-0006) y movería la EB predicha sin corpus para validarla. En su lugar el Perito lo declara: `describeSubstrateClass` (clase vigente, rangos, cita y aviso dentro de `THRESHOLD_NOTICE_BAND_PP` del umbral, banda de interfaz sin valor agronómico) y `describeClassChange` (tarjetas cuyo ajuste cambia la clase). Ninguna de las dos altera clasificación ni rangos. Pruebas: `species-targets-class-note.test.js`.

**Dosis de minerales de pH.** La cantidad automática de un aditivo de pH (`role: 'aditivo_ph'`) nunca supera su dosis típica documentada en `PH_MINERAL_DOSES` (`recipe-optimizer.js`; hoy solo CaCO₃ 0,5–1 %, `knowledge_base/02_substrates/supplementation.md`), y la corrección de pH nunca baja un mineral presente. Un mineral sin dosis documentada (ceniza vegetal, cascarilla de huevo) se sugiere sin cantidad. Agregar una fila exige fuente en la base de conocimiento. "Sin mineral buffer de pH" solo aparece si la receta no tiene yeso, CaCO₃ ni otro aditivo de pH y el aviso de calcio (sustrato no estéril) no aplica. Pruebas: `perito-ph-mineral.test.js`.

**Auto-mejorar.** `autoImproveRecipeDetailed` (en `simulador-app.jsx`) mide el progreso con el evaluador del Perito: un paso se acepta si quita críticos sin bajar el score, o si sube el score con los mismos críticos (`autoImproveIsBetter`); nunca si agrega críticos. Evalúa todos los ajustes accionables y sus correcciones combinadas y, si ninguno avanza solo, pares de ajustes. En la UI entra al historial como un solo paso ("Deshacer Auto-mejorar") y deja un resumen (`AutoImproveSummary`) mientras la receta sea la que produjo. `applyOptToRecipe` no modifica un ingrediente bloqueado aunque sea el objetivo del ajuste. Pruebas: `perito-auto-improve.test.js` y `e2e/perito-auto-improve.browser.cjs`.

**Recuperación del Formulador.** El borrador local (`setas_formulator_draft_v1`) y el Recetario (`setas_v6`) son independientes. La copia JSON de «Descargar borrador» conserva la especie, su confirmación, filas, bloqueos y nombre. «Restaurar borrador» valida la copia completa y pide confirmación al reemplazar trabajo. Los parámetros de preparación y registros de lote quedan fuera de la copia. Si otra pestaña cambió los datos, descarga el borrador antes de recargar. La comparación de revisiones previene escrituras obsoletas detectables, pero localStorage no ofrece transacciones entre pestañas. `persistRecipes` lee la copia escrita para conservar el modelSnapshot que añade el puente. Prueba: `node e2e/formulator-recovery.browser.cjs`.

**Un solo Formulador y diagnóstico.** La navegación expone Receta (`builderSubTab: 'formular'`), Escenarios (`'generador'`, `workbenchMode: 'optimizador'`) y Comparar (`'generador'`, `'morphing'`). La especie y el origen se configuran una sola vez, fuera de los paneles. `openBuilderSubTab` sincroniza destino, modo y foco; las flechas, Home y End recorren los tres tabs. `renderPeritoPanel()` vive únicamente en la revisión de Receta (`#bl-perito`); métricas, evaluación técnica y contexto físico se despliegan con `<details>`. Escenarios y Comparar conservan el borrador; solo cargar o aplicar una alternativa lo modifica. No recrear la Mesa del Perito ni una segunda navegación interna. Pruebas: `e2e/perito-panel-unified.browser.cjs`, `e2e/formulator-review.browser.cjs`.

**Dirección y alternativas de las sugerencias.** `quantifyItem` no propone un % que aleje C:N o N de su objetivo: si dentro de su tope el ingrediente no acerca la métrica, la tarjeta lo dice y `generateOptimizer` busca otro ingrediente compatible (bodega primero con bodega activa; sin bloqueados ni aditivos), evaluado con el mismo contexto del veredicto y aceptado solo si acerca la métrica sin agregar críticos ni bajar el score (`alternativeFor`). Si el ajuste llega a su tope sin entrar en rango, ofrece completar con un segundo ingrediente (`comboApply`, `comboFromCap`). Dos tarjetas con el mismo ajuste dejan el botón en la primera (`sameAdjustmentAs`). Sin salida, la tarjeta lo dice. No agrega topes ni objetivos nuevos. Pruebas: `perito-alternatives.test.js` y `e2e/perito-alternatives.browser.cjs`.

**Costo sin objetivo con fuente.** No hay objetivo de costo de sustrato con fuente (`knowledge_base/07_business/pricing.md`: costo por kg desconocido; la comparación válida es COP/kg vendible con lotes reales). Por eso la métrica de costo del Perito y del Generador manual se muestra con su valor y procedencia (`procedenciaCosto`), sin calificación Óptimo/Ajustar (`metric-no-target`). "Oportunidad de costo" compara el costo del nitrógeno (precio por kg seco ÷ fracción de N) del suplemento de la receta contra suplementos compatibles en bodega; no usa umbrales fijos. `scoring.js` (`COST_BREAKPOINTS`) no se tocó: afecta veredicto y ranking y queda pendiente hasta tener COP/kg vendible real. No volver a introducir umbrales de costo sin fuente. Pruebas: `perito-cost-thresholds.test.js`.

**Una proyección de EB por receta activa.** `recipeEBForecast` conserva el valor central de `blendEBWithHistory` y adjunta la banda calculada con ese mismo historial de Bitácora. El dial, los indicadores, el panel compacto y el puente de presentación consumen esa proyección explícita. Las pruebas guardadas siguen disponibles como contexto y como comparaciones retrospectivas; no sustituyen la proyección activa en el puente. Las métricas técnicas del Formulador se despliegan con `<details>` tanto en escritorio como en móvil.

**Banda de predicción y compatibilidad del ranking.** Sin validación independiente, la confianza de la banda se limita a media (ADR-0007); historial débil no estrecha el piso heurístico de incertidumbre. `rankingConfidenceScore` conserva exclusivamente el coeficiente numérico heredado del buscador para evitar reordenar Escenarios. No es una probabilidad ni confianza de evidencia o predicción. El error de predicciones guardadas se informa como MAE retrospectivo en puntos de EB, con el número exacto de comparaciones; no valida el modelo actual ni la cobertura del rango. Pruebas: `prediction-integrity.test.js`, `perito-input-bridge.test.js`, `e2e/history-eligibility.browser.cjs`. La exactitud de campo sigue requiriendo el corpus real de la compuerta empírica.

## 3b. El modelo agronómico vive fuera del JSX

Desde la extracción de Fase 2, el catálogo y el modelo ya no están dentro de
`simulador-app.jsx`:

| Módulo | Contenido | Tamaño |
|---|---|---|
| `substrate-catalog.js` | `SPP`, `INGS`, `CATS`, `PRESETS` | 46 KB |
| `substrate-analysis.js` | `analyze()`, `EB_PENALTY_BALANCE_BAND` | 7 KB |
| `substrate-diagnosis.js` | `diagnose()` | 8 KB |

`simulador-app.jsx` los consume por el puente UMD de siempre
(`typeof X!=='undefined' ? X : require('./x.js')`), así que los nombres `SPP`,
`INGS`, `analyze` y `diagnose` siguen en scope y el resto del archivo no cambió.

Dos reglas al tocarlos:

1. **Orden de carga.** `substrate-analysis.js` lee el catálogo al cargarse, no de
   forma perezosa. En `firebase/auth-gate.js` y en `__harness.html` el catálogo va
   primero. Invertirlos no rompe Node (hay `require`) pero deja la app en blanco en
   el navegador. `substrate-modules.test.js` lo verifica.
2. **Compuerta empírica.** Depende del tipo de cambio (`AGENTS.md` §4):
   - Alta o corrección de una entrada de `substrate-catalog.js` con fuente citada:
     tests unitarios y `python3 scripts/quality/check_kb_sync.py`. No exige corpus.
   - Cambio a `substrate-analysis.js` (`analyze()`), a los pesos o cortes de
     `scoring.js` o al ranking: `npm run perito:regression` con su salida adjunta
     al PR. Sin corpus de campo el comando sale con código 1; el cambio queda
     declarado como no validado y requiere aprobación humana, no se da por bueno.
   - En ambos casos, `npm run perito:drift -- --baseline=main` muestra qué
     recetas de referencia (`PRESETS`) cambiaron de EB, C:N, score o status
     respecto a la base. No valida nada —ninguna tiene EB medida—; hace visible
     el efecto del cambio.

   Ver `docs/agents/ground-truth-corpus.md`.

Para probar funciones puras que todavía viven en el JSX, `test-support/jsx-extract.js`
sigue existiendo, pero ya resuelve por `require()` todo lo que se extrajo. Cada
declaración que se mueva a un módulo propio es una menos que re-parsear.

## 4. Build de `simulador-app.jsx`

### Preparación para producción

`production-readiness.js` deriva diez requisitos del plan activo: especie, preparación, críticos del Perito, disponibilidad descontando reservas, semilla, humedad medida, equipo/ciclo, sala, sensores y revisión humana. El panel vive en Preparar mezcla y tiene acceso desde Hoy. No ejecuta transiciones, reserva ni consume inventario.

Las inspecciones manuales requieren responsable y referencia, se vinculan a especie, revisión de preparación, sala, contenedor, código/fecha y lotes de semilla asignados. Los cambios invalidan su vigencia. La revisión final también depende del stock, reservas, ocupación y estado de los demás requisitos. Las lecturas de sensores requieren origen físico conocido, calidad válida y frescura por métrica; transportar una prueba por Firestore no la convierte en evidencia física.

`sdp_production_readiness` conserva las inspecciones localmente mediante el registro de recuperación existente y se incluye en exportación/restauración de respaldos. Cada inspección es un registro inmutable que sube a `production_readiness` (una revisión nueva reemplaza a la anterior por fecha; las reglas solo permiten crear) y llega a los demás equipos por la sincronización de colecciones (ADR-0009). Las inspecciones no sustituyen la autorización del ensayo en Bitácora. Cuando el tratamiento es esterilización en autoclave, la revisión de equipo exige la corrida (ID del ciclo) y un bioindicador sin crecimiento; con crecimiento, el requisito queda bloqueado. Las referencias son declaraciones del revisor; el sistema no certifica el contenido de un informe físico. Pruebas: `production-readiness.test.js` y `e2e/production-readiness.browser.cjs`.

El fuente editable son los archivos JSX listados en `jsx-sources.cjs`: `views/*.jsx` y, al final, `simulador-app.jsx` (ADR-0011). `node build.js` los une en ese orden y genera un solo `simulador-app.js`, que es lo que consume el navegador (requiere `npm install` una vez — `esbuild` es devDependency).

Los archivos comparten un único ámbito: no hay imports entre ellos y un nombre declarado en uno es visible en los demás. Reglas para un archivo de `views/`:

- Solo declaraciones de nivel superior (componentes, hooks, helpers).
- No usar, al evaluarse, un nombre declarado en un archivo posterior de la lista; dentro de una función o componente sí.
- Agregarlo a `jsx-sources.cjs`. `build.test.js` falla si falta, o si un nombre se declara en dos archivos.
- Tras mover código entre archivos, correr `npm run test:browser`: un error de orden de evaluación no lo detectan los tests unitarios, solo la carga real del bundle.

Los tests que comprueban texto del fuente leen las fuentes unidas con `test-support/jsx-source.js`, no `simulador-app.jsx`.

Después de cualquier cambio en una fuente JSX:

```bash
cd field-os-simulador/setas-os
node build.js
npm run test:unit
```

La suite está separada en dos comandos porque tienen costo y modo de fallo
distintos:

- `npm run test:unit` — ~1000 tests en ~5 s, sin navegador. Es el loop de trabajo.
- `npm run test:gates` — los gates de Criterio (`paso1-criterio-gate.test.js`),
  que levantan Chromium headless vía Playwright. La ruta del ejecutable la
  resuelve `chromium-path.cjs` (que reexporta `scripts/quality/chromium-path.cjs`):
  usa `SETAS_CHROMIUM_EXECUTABLE` si está, luego `CHROMIUM_EXECUTABLE_PATH`,
  luego Chromium del sistema, luego el navegador preinstalado bajo
  `/opt/pw-browsers` por el enlace sin número de build, y si nada hay, deja que
  lo resuelva Playwright, que necesita `npx playwright install chromium`. Donde
  el entorno ya trae un Chromium de otra versión no hay que exportar nada ni
  reinstalar.
- `npm test` — ambos, en ese orden. Es lo que corre CI.

Mezclarlos en un solo comando hacía que un entorno sin el build exacto de
Chromium devolviera 11 fallos rojos ajenos al cambio en curso.

`node build.js` transforma JSX a JS y escribe `simulador-app.js` con un SHA-256 de las fuentes unidas en el encabezado. `build.test.js` recalcula ese hash y falla si no coincide — así un JSX editado sin reconstruir el bundle no llega a producción en silencio, pero **solo si la suite se corre antes del merge**.

Un cambio en React no está terminado hasta que:
1. La fuente JSX tiene la modificación.
2. Se corrió `node build.js`.
3. `simulador-app.js` regenerado forma parte del mismo commit.
4. `npm run test:unit` pasa (y `npm run test:gates` si el cambio toca el shell o el DS).

Ninguna CI corre `node build.js`. Lo que hay es verificación: `build.test.js` lee el
banner `// source-hash: <sha256>` de `simulador-app.js` y lo compara contra un hash
fresco de las fuentes de `jsx-sources.cjs`. Por eso el bundle generado tiene que ir en el mismo
commit — la CI detecta el desfase, pero no lo corrige.

### Release, autenticación y actualización offline

`deploy.yml` ejecuta los workflows reutilizables de calidad del repositorio y de
Setas OS contra el mismo commit. Pages sólo publica `main` cuando ambos terminan
correctamente; una ejecución manual tiene las mismas compuertas. La validación
de release establece `E2E_REQUIRE_AUTH=true`: faltan credenciales, falla el login
o se pierde la sesión durante el recorrido → falla la validación. Un entorno
local/PR sin credenciales puede omitir explícitamente los recorridos autenticados;
con credenciales configuradas, un login fallido siempre es un fallo.

`build.js` conserva el hash JSX del bundle y genera además la versión de caché y
la lista de assets desde `release-assets.cjs`: shell, módulos, CSS, vendor,
fuentes e imágenes. Cualquier cambio de runtime requiere `npm run build`, incluso
si no cambia JSX. Los directorios de tests, sesiones, funciones y datos de campo
no se leen. Las marcas generadas del propio worker se normalizan para que dos
builds consecutivos produzcan los mismos bytes.

La primera instalación sólo precachea BOOT y conserva la carga diferida del gate.
Al actualizar una caché que ya contiene el bundle autenticado, el nuevo worker
descarga todos los assets de la versión antes de activar y purgar las cachés
anteriores de Setas OS. Si una descarga o la cuota falla, sigue disponible el
worker anterior. Esta actualización requiere descargar el conjunto de assets
estáticos (aproximadamente 22 MB actualmente); no descarga datos de Firestore.
Una respuesta online válida sigue disponible aunque falle su guardado en caché.
`e2e/service-worker-upgrade.browser.cjs` prueba actualización en segundo plano,
instalación fallida y reapertura offline en un subdirectorio como GitHub Pages.

## 5. Datos compartidos entre dispositivos (ADR-0009)

Varios equipos escriben a la vez. Bitácora y Bodega se leen en vivo de Firestore (`firebase/remote-sync.js`) y se fusionan con la copia local a tres bandas (`sync-merge.js`, con la última versión vista del servidor en `sdp_sync_base_v1`). `device-sync.js` decide qué claves locales escribir y qué encolar; la app persiste esas claves en una sola escritura (`SetasPrototype.persist`) y encola en la misma cola de Bitácora.

- **No escribir stock de Bodega en Firestore como número.** `sdp_lotes` es una proyección de `sdp_inv_ledger` (asientos `open`/`delta`/`patch`, `inventory-entries.js`). Cualquier cambio a `sdp_lotes` se convierte en asientos automáticamente; un camino nuevo que modifique lotes no necesita hacer nada más que escribir `sdp_lotes`.
- **No borrar documentos sincronizados.** Se escribe una lápida (`deleted: true`); las reglas no permiten `delete` en las colecciones de Bodega.
- **Un registro que solo crece necesita resolvedor.** `lifecycleEvents` se une (y en el servidor se escribe con `arrayUnion`); `status` de reservas solo avanza. Un campo nuevo de ese tipo debe declararse en `device-sync.js` y protegerse al escribir, o un equipo atrasado lo pisará.
- Una colección nueva para sincronizar se agrega en `COLECCIONES` (`remote-sync.js`), `COLLECTIONS` (`device-sync.js`) y `firestore.rules`.
- Los ciclos de sala (`sdp_room_cycles`, colección `room_cycles`) se sincronizan igual; un ciclo cerrado no vuelve a activo. Mientras un ciclo está activo, `room-cycle-targets.effectiveBands` pone sus bandas encima de `ROOM_TARGET_BANDS`: Cámaras, la ficha del lote y el motor de alertas leen esa misma salida, nunca `ROOM_TARGET_BANDS` directo. Las bandas sugeridas salen de `knowledge_base/metadata/species.yaml` (copia en `KB_SPECIES`, verificada por `room-cycle-targets.test.js`) y cada banda guarda su origen: `kb-operational`, `kb-literature` o `manual`.

Pruebas: `device-sync.test.js` (convergencia con dos equipos y un servidor simulado) y `e2e/multi-device-sync.browser.cjs` (la app real en dos contextos de navegador).

### Código de lote entre equipos (DEC-030)

El código `SDP-AAMMDD-ESP-Rnn` es la clave de `public_lotes/{codigo}` y lo que resuelve el QR: tiene que ser único en la bitácora y no se renombra. El `id` interno (`BIT_<ms>`) sigue siendo la identidad del registro. Lógica pura en `bitacora-model.js` (`suggestLotCode`, `lotCodeConflict`, `findDuplicateLotCodes`), probada en `lot-code.test.js`.

- **AAMMDD** = fecha de inoculación en America/Bogota (UTC−5 fijo; Colombia no tiene horario de verano). Si el formulario ya trae `fechaInoculacion`, se usa esa; si no, la fecha de Bogotá de ahora. Mientras el operador no edite el código sugerido, cambiar la fecha lo recalcula.
- **Rnn** = max(Rnn de los lotes vivos y de los códigos retirados)+1, secuencia global (no por fecha ni especie). Al borrar un lote su código pasa a `sdp_bit_codigos_retirados` y no se reutiliza (las etiquetas impresas siguen circulando). El reinicio de piloto vacía esa lista.
- **Al guardar** (Bitácora, Formulador y Producción) se rechaza un código que ya tenga otro lote vivo o que esté retirado, y se ofrece el siguiente.
- **Sin conexión, varios equipos.** Sin red no hay contador compartido, así que dos equipos pueden calcular el mismo Rnn. No se cambia el formato para evitarlo (DEC-030 lo fija); se detecta al sincronizar: cuando llega el lote del otro equipo, `findDuplicateLotCodes` conserva el código para el lote creado primero (`createdAt`, luego `id`). Los demás quedan marcados: aviso en la Bitácora, `SetasLotCodeGuard` impide que `publicarLote` los publique, la ficha pública del lote que conserva el código se vuelve a publicar (deshace una sobrescritura hecha mientras el otro equipo estaba sin red) y borrar el duplicado no borra esa ficha. Resolver el duplicado es decisión de Dirección. Regla operativa para evitarlo: crear lotes desde un solo equipo, o con conexión.
- **Protección en el servidor.** Cada ficha pública lleva `ownerKey` = SHA-256 del `id` interno del lote, truncado a 32 hex (`public-trace-dto.computeOwnerKey`; opaco pero determinista, no es secreto ni autoriza nada). `firestore.rules` rechaza una escritura en `public_lotes/{codigo}` que cambie o quite el `ownerKey` existente, y una cosecha cuyo `ownerKey` no coincida con el del lote padre. Una ficha anterior sin `ownerKey` la reclama la primera escritura que lo traiga; `firebase/scripts/backfill-public-lotes.js` lo completa y omite los lotes con código duplicado.
- Límites conocidos: la lista de códigos retirados es local del equipo que borró el lote. Una escritura con `merge` sin `ownerKey` (un cliente con el bundle anterior) conserva el dueño existente pero sí puede cambiar los demás campos; desaparece cuando ese equipo actualiza la app. Las reglas no pueden comprobar el dueño en un `delete` (no lleva datos); ese caso lo cubre el cliente (`purgeBitLote` no borra una ficha cuyo código tenga otro lote vivo).

## 5b. Automatización de los nodos de control: Setas OS solo lee

El control de cada sala vive en el firmware del nodo (DEC-001, `esphome/CONTRATO_NODOS.md`); Setas OS no tiene ruta de escritura hacia un relé ni hacia un nodo y no se le añade ningún botón de forzado. Lo que sí muestra, sin pantallas ni pestañas nuevas:

- **Dato:** el último `node_status` (`setas.node-status.v1`) de cada nodo llega en `telemetria_salas/{roomId}.device_readings.{deviceId}`. `live-telemetry-bridge.js` lo expone aparte de las lecturas (`snapshot.nodeStatuses`, `getNodeStatuses`): un paquete con solo estado (sensor inválido) no produce lecturas pero la alarma debe verse.
- **Modelo de vista:** `node-automation.js` valida el estado contra el perfil de la sala (`node-control-profiles.json`; `PROFILES` es su copia con test de paridad) y lo convierte en relés comandados, alarmas, consigna y antigüedad. Sala sin perfil = «Sala sin automatización» (hoy Martha e incubación); perfil sin estado = «Sin datos del nodo»; un estado que no cumple el perfil no se muestra. Los relés son estado comandado (`reported`), no la medición del contacto.
- **Antigüedad:** umbrales de `sensor-health.js` (`DEFAULT_FRESH_MS` → obsoleto, `DEFAULT_OFFLINE_MS` → sin enlace); no hay un umbral propio.
- **Consigna:** `room-node-setpoints.compareNodeSetpoints` compara techo y arranque que reporta el nodo con la banda de temperatura del ciclo activo; una diferencia pide recompilar el firmware. La procedencia mostrada es la de la banda del ciclo (`SOURCE_LABELS`).
- **Hoy:** `today-exceptions.js` añade filas `nodo` (alarma activa, sin enlace, consigna distinta, fuera de banda con la calefacción comandada). El tiempo fuera de banda es el parámetro `nodeOutOfBandMs`; por defecto toma `anomaly-thresholds.DEFAULT_DWELL_MS.temperature_c` y se mide desde el `since` de la alerta del motor.
- **Ficha de lote:** `cycle-out-of-band.js` calcula horas fuera de banda por etapa y métrica con las bandas del ciclo y la telemetría de `sdp_telemetry_v1`; con cobertura menor que 0,5 dice «Datos insuficientes» y la cobertura, sin número. Hueco máximo y corte de cobertura vienen de `contamination-risk.js`.
- **Bandas sin fuente:** `room-cycle-targets.bandOrigins` declara el origen de cada banda efectiva; las de `ROOM_TARGET_BANDS` se muestran como «predeterminado de la app, sin fuente».
- **Hub IoT sin datos ni reglas inventados:** la pestaña «Nodos de control» del Hub solo reutiliza `node-automation.buildRoomAutomation` y `NodeAutomationCard` por sala (las de `ROOMS_CONFIG` más las que tengan perfil): sala sin perfil = «Sala sin automatización», perfil sin estado = «Sin datos del nodo», nodo con estado = su tarjeta de solo lectura; el contador de la pestaña cuenta estados recibidos, no nodos de ejemplo. Se retiraron `DEFAULT_IOT_NODES` (IP, MAC, RSSI y métricas inventadas, siempre «online»), la pestaña «Reglas de Automatización» (umbrales de histéresis/FAE y «Guardar Parámetros de Automatización»: estado local sin consumidor ni ruta a un relé), `createTelemetryServer` del adaptador ESP32 (HTTP sin autenticación y con CORS abierto que nadie arrancaba; la ingesta real es `telemetry-publisher/`), la plantilla `setas_esp32_telemetry_template.yaml` (relés en GPIO18/19) y el CSS `.climate-actuator-*`. Una regla de actuación se cambia en el firmware del nodo (`esphome/`), no en Setas OS.
- **Carga de scripts:** `room-node-setpoints.js`, `node-automation.js` y `cycle-out-of-band.js` deben registrarse en `PROTECTED_APP_SCRIPTS` (`firebase/auth-gate.js`) después de `room-cycle-targets.js`. Hasta entonces la app degrada: el panel dice «Sin datos de actuadores», Hoy no muestra filas de nodo y la ficha de lote no pinta las horas.

Escenario: E2E-12 en `E2E_SCENARIOS.md` (`e2e/node-automation.browser.cjs`, transporte simulado).

## 5c. Calificación del autoclave (G1–G5, PQ-1): datos medidos, decisión humana

Antes de inocular, `knowledge_base/06_operations/quality_control.md` exige ciclo térmico validado y la [matriz Go / No-Go](../../knowledge_base/06_operations/operational_commissioning.md#matriz-de-demostración-go--no-go--1941x-y-shiitake) exige G1–G4 cerradas con autorización humana. Hasta noviembre de 2026 la app verificaba el equipo de Preparación con **un** bioindicador negativo; ahora lo hace contra esa matriz. Interfaz: Producción → «Calificación del autoclave» (`views/autoclave-qualification-panel.jsx`), debajo de Preparación para producción.

- **Modelo:** `autoclave-qualification.js` (`SetasAutoclaveQualification`, en el bundle vía `jsx-sources.cjs`). Registro sólo-anexar `setas.autoclave-qualification.v1` en `sdp_autoclave_qualification_v1`: protocolo (borrador → aprobado, inmutable), configuración de carga (inmutable), corrida, datos del datalogger, indicadores, desviaciones y revisiones de compuertas. El estado se pliega desde los eventos; nada se sobrescribe.
- **Cálculo de una corrida (`evaluateRun`):** T_sat por IAPWS-IF97 región 4 con la presión ambiente **medida** y la corrección del certificado del manómetro; ΔT = T_sat − T_cámara en magnitud; t_lag por sonda hacia el objetivo térmico declarado; F₀ trapezoidal por sonda de producto **solo dentro de la meseta declarada**; huecos de datos mayores al máximo del protocolo invalidan; IB negativos solo cuentan con su control positivo válido. Prioridad del estado: inválida > no conforme > pendiente > conforme.
- **Qué invalida sin discusión:** protocolo aprobado después de la corrida, G1 abierta al ejecutar (fecha efectiva de la revisión), meseta redefinida después de cargar datos, registro que empieza sobre el objetivo térmico, control positivo fallido, indicadores vencidos. Reemplazar datos deja la corrida pendiente hasta cerrar una desviación que lo explique.
- **Serie (`evaluateSeries`):** las últimas `runsRequired` corridas de la configuración, mismo protocolo, todas conformes y rango de t_lag máximo dentro del límite. Una fallida reinicia.
- **PQ-2 (`evaluateStudy`):** estudios A/B (sustrato procesado sin spawn, sellado y abierto/resellado; n por grupo) y C (placas del lote de spawn y blancos). Se fijan antes de empezar —n, duración (A/B dentro de 15–21 días), temperatura y tolerancia, frecuencia máxima de lectura— y son inmutables. Cada lectura registra todas las unidades y la temperatura medida. Contaminación en A o B, placa contaminada o salto micelial tardío → no conforme; incubación fuera de tolerancia, hueco entre lecturas o blanco con crecimiento → inválido; antes de la duración fijada → en curso. G3 se cierra solo con un estudio A/B conforme y G4 con uno C conforme.
- **Liberación (`assessRelease`):** G1–G4 cerradas; G2 solo vale si la serie vigente de **esa** configuración sigue conforme (una corrida posterior no conforme bloquea) y G3/G4 solo mientras su estudio siga conforme (una lectura posterior contaminada las reabre); la carga planificada debe ser la calificada (mismo número de bolsas y masa por bolsa ±0,05 kg de redondeo). G5 se informa y no bloquea un piloto.
- **Umbrales:** `CANDIDATE_PROTOCOL` copia la ficha PQ-1 (propuesta del propietario 2026-11-03, sin validar). `thermalTargetC` y `maxGapMin` no tienen candidato: los declara quien redacta el protocolo, y aprobarlo exige el fundamento microbiológico. La app aplica el protocolo; no aprueba ciclos.
- **Preparación:** `production-readiness.js` recibe `input.autoclaveReleases` (calculado en `simulador-app.jsx`) y exige `details.qualificationConfigId` para verificar el equipo de autoclave. Pasteurización y cal no cambian.
- **Autorizar ensayo controlado (Bitácora):** para un lote con autoclave, `PrototypeReleaseDialog` muestra `bestReleaseForLoad` para la carga del lote. Autorizar sigue siendo decisión humana; si el ciclo no está calificado exige reconocerlo y guarda `autoclaveQualification` (estado, detalle, configuración) en `trialRelease`.
- **Simulador del Perito:** `sterilization-kinetics.js` sigue siendo un modelo (meta F₀ 12, antecedente). El modal lo rotula y nunca alimenta este registro.
- **Persistencia y sincronización:** local, atómica con `SetasPrototype.persist`, incluida en el respaldo de ensayos y sincronizada entre equipos (ADR-0009): colecciones `autoclave_qualification` y `thermal_mapping` en `device-sync.js` y `firebase/remote-sync.js`; cada evento o registro nuevo se encola con `crearDocumento`. Las reglas (`firebase/firestore.rules`, autorizadas por Sebastián el 2026-11-21) solo permiten crear, con esquema, id, tipo y responsable; nunca editar ni borrar. Un evento no supera 900 000 caracteres (límite de 1 MiB de Firestore). Dos equipos que registren a la vez el mismo ID de corrida o configuración no se detectan como conflicto: el plegado conserva el último por fecha. «Exportar registro» produce el JSON para el servicio técnico.

Pruebas: `autoclave-qualification.test.js` (incluye los valores de verificación de IAPWS-IF97), `production-readiness.test.js`, `e2e/autoclave-qualification.browser.cjs` y `e2e/production-readiness.browser.cjs` (fixture sintética `e2e/autoclave-fixture.cjs`).

## 5d. Mapa térmico de incubación (OAP-0001)

El gate térmico del prototipo de incubación (`knowledge_base/10_ai_workflows/OAP-0001-modular-incubation-validation.md`, `04_facility/incubation.md`) se evalúa con datos de datalogger en Producción → «Mapa térmico de incubación» (`views/incubation-thermal-panel.jsx`).

- **Modelo:** `thermal-mapping.js` (`SetasThermalMapping`). Registros inmutables `setas.thermal-mapping.v1` en `sdp_thermal_mapping_v1` (respaldo de ensayos incluido; sincronizados en la colección `thermal_mapping`, ver 5c).
- **Offsets (`computeOffsets`):** sondas juntas en un punto; offset = mediana de (sonda − referencia), con referencia = mediana del grupo en cada instante o una sonda elegida. Menos de 48 h de comparación no se guarda. Corregido = lectura − offset. La mediana y la referencia son decisiones de cálculo declaradas, no de la KB.
- **Uniformidad (`evaluateMap`):** después del fin de estabilización declarado, ΔT = máx − mín de base, centro y tope corregidos; cumple si ΔT ≤ 2 °C en ≥ 95 % de los intervalos. Un instante sin las tres posiciones cuenta en el denominador como no demostrado. Sin offsets para las tres sondas, o ensayo de menos de 72 h → datos insuficientes. Los offsets deben haberse medido antes del ensayo.
- **Unidad (`unitSummary`):** toma el último ensayo de cada tipo; «Vacío y carga simulada cumplen» no autoriza compra en volumen (faltan ciclo biológico y los demás gates de `incubation.md`).
- **Criterio:** provisional y de uniformidad del prototipo, no setpoint de cultivo (`CRITERIA.origin`).

Pruebas: `thermal-mapping.test.js`, `e2e/incubation-thermal.browser.cjs`.

## Preguntas para revisar un PR que toque navegación o el Formulador

1. ¿Alguna acción de React cambia de pestaña sin notificar al shell (`setTab`/`setBitTab` directo en vez de `goTab`/`goBitTab`)?
2. ¿Se modificó el motor que realmente ejecuta producción (`perito-scenarios.js`), o por error el oráculo legado (`recipe-optimizer.js`)?
3. ¿El bundle generado (`simulador-app.js`) y las pruebas corresponden al `simulador-app.jsx` que se está revisando?

Los tests de texto (regex sobre el código fuente) sirven para contratos estructurales simples, pero no detectan bugs de flujo real entre shell y React — los tres bugs de navegación reales encontrados en agosto de 2026 pasaron pruebas de este tipo. Los flujos que cruzan shell → React → shell requieren verificación manual en navegador o (pendiente de implementar) pruebas E2E reales.

### Evidencia del Perito antes de producción

`npm run perito:literature` compara el modelo con literatura exploratoria. En el catálogo publicado, `requireStudyKeys` exige ensayo, brazo y horizonte para cada fila evaluable. Una observación de EB se identifica por `trialId`, `armId` y `flushes`. Para reservar un estudio, marcar todas sus filas con `reserved: true` y `useInMetrics: false`. Una reserva posterior al análisis no recupera la independencia de un estudio ya consultado.

El informe muestra el error absoluto medio por observación y el promedio de los errores medios de cada estudio, dando el mismo peso a cada estudio. El error firmado resta la referencia a la predicción. La fracción dentro de la banda se interpreta junto a su anchura. El build incorpora el resumen por especie y falla si la comparación está incompleta. Estas métricas no reajustan el modelo.

Para reconstruir el historial disponible al pronosticar, pasar `asOf` en milisegundos UTC y `excludeLoteId` con el lote objetivo. Solo entran resultados con `outcomeAvailableAt` anterior al corte. Para evaluar después el pronóstico, usar un corte posterior y verificar que la captura precede o coincide con el registro, que el registro precede al primer resultado y que este precede o coincide con la disponibilidad final. Las marcas `forecastRecordedAt`, `firstOutcomeAt` y `outcomeAvailableAt` requieren una fuente de confianza. El cliente comprueba el orden temporal, sin autenticar su procedencia.

### Registro y auditoría de pronósticos

Ver [ADR 0013](../../docs/adr/0013-verificacion-pronosticos.md) y [protocolo prospectivo](PERITO-VALIDACION.md). En un proceso Node de confianza, crear un registrador mediante `ledger({directory, publicKey, privateKey})` de `perito-forecast-ledger.cjs`. El directorio debe existir fuera de la aplicación. Las claves son objetos KeyObject Ed25519. Mantener estable el tipo del identificador del lote.

1. Al recibir el pronóstico original, llamar a `recordForecast(id, forecastSnapshot)`.
2. Al primer resultado, incluso sin pronóstico, llamar a `recordFirst(id)`. Al cierre verificado, llamar a `recordFinal(id, actualEB)`. Investigar las escrituras duplicadas o incompletas sin sobrescribir los registros.
3. Para lectura crear `reader = ledger({directory, publicKey})` con una clave pública de confianza. Evaluar con `evaluateForecast({...lote, ...reader.chronology(lote.id)}, cosechas, {asOf, verifyChronology: reader.verifyChronology})`. Registrar por separado los lotes con eventos ausentes o firmas inválidas. No eliminarlos del censo.

El build ejecuta el cotejo local con las transcripciones. Para revisar sus carencias usar `node perito-source-audit.cjs`. Con `--online` también comprueba el DOI en cada página. La disponibilidad de red no condiciona el build.
