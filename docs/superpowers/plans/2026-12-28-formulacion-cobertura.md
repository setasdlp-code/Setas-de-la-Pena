# Cobertura del espacio de recetas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que el cupo de 300 semillas que llega a `evaluate()` cubra bases y suplementos en vez de gastarse en el suplemento más barato del catálogo.

**Architecture:** Dos cambios aislados en `perito-scenarios.js`, ambos en el recorte previo a la evaluación. `cheapSeedRank` pasa de una ronda sobre claves de base compuestas (588 grupos, cupo 300, la ronda nunca avanza) a un reparto jerárquico de dos niveles: base dominante única × suplemento dominante, costo ascendente dentro del par. `makeMutations` deja de ordenar las candidatas a añadir por costo global y reparte su cupo de 20 en ronda entre roles. Ninguno toca `analyze()`, el scoring ni la selección.

**Tech Stack:** JavaScript sin dependencias (patrón UMD), `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-28-formulacion-cobertura-design.md`

## Global Constraints

- No se edita `substrate-analysis.js` (`analyze()`), `scoring.js`, `selectRecommended`, `scoreRecipe`, `assessSeverity` ni `detectSeverity`. Este trabajo cambia qué recetas se evalúan, no cómo se evalúa cada una.
- Sin aleatoriedad: todo orden es determinista y con desempate explícito por `canonicalRecipeKey` o por id ascendente.
- No se llama a `analyze()` ni al scoring dentro del pre-rank. Todo se lee de la semilla.
- No se emite ni se cambia ningún nivel de confianza (ADR-0007), ni entra evidencia de producción a ninguna ruta (ADR-0004).
- Vocabulario: Formulador, Perito, Escenario, Lote. Nada de «óptimo», «mejor» o «siempre» sobre un parámetro de cultivo, en código, comentarios o mensajes de prueba.
- **Línea base de pruebas:** en el árbol limpio `npm run test:unit` da 2416 pass / 15 fail. Las 15 son `node_modules` ausente (`esbuild`, Playwright), no defectos: `bag-photo-store`, `field-action-sheet`, `field-event-*` (7), `release-workflow`, `telemetry-hardware-design`, `perito-draft:12` y 4 de validación de credenciales. Un fallo fuera de esa lista es una regresión propia. Lista en `/tmp/claude-0/s/824643133068/scratchpad/baseline-fails.txt`.
- `perito-scenarios.js` no es fuente JSX: no entra a `simulador-app.js`. Pero sí es asset de runtime, y `build.js` estampa `CACHE_VERSION` en `sw.js` desde su hash, así que el build es obligatorio al final (Task 3).

## Review Focus

Clases de entrada que el diseño implica y que ninguna prueba de cobertura ejercita por sí sola. Cada una tiene su prueba en la tarea que posee el código:

- **Pool menor que el cupo** (reishi, 29 semillas): debe devolver exactamente el mismo conjunto y el mismo orden que hoy, no reordenarlo. → Task 1.
- **Semilla sin base de carbono**: el bucket `'sin_base'` debe existir y no perder esas semillas. → Task 1.
- **Empate de dominancia**: dos insumos del mismo rol con igual `p` deben resolverse por id ascendente, no por orden de aparición en la receta. → Task 1.
- **Id ausente del catálogo**: una semilla con un id que `ingredients` no trae debe costar 0 para ese insumo y no lanzar. → Task 1.
- **Rol sin candidatas** (`p_eryngii` no tiene ningún `aireador`): el reparto por rol no puede dividir por cero ni entregar menos candidatas que el cupo permite. → Task 2.

---

### Task 1: Reparto jerárquico del cupo de semillas

**Files:**
- Modify: `field-os-simulador/setas-os/perito-scenarios.js` (`cheapSeedRank`, ~línea 1494)
- Test: `field-os-simulador/setas-os/perito-scenarios-coverage.test.js` (crear)

**Interfaces:**
- Consumes: `generateStructuralSeeds`, `canonicalRecipeKey`, `INGS`/`SPP` de `substrate-catalog.js`.
- Produces: `cheapSeedRank(seeds, ingredients) -> seeds[]` — misma firma y mismo contrato que hoy (devuelve **todas** las semillas reordenadas; el recorte a `structuralSeedCap` lo sigue haciendo el llamador en `searchScenarios:1709`). Añade al `api` dos helpers puros: `dominantBaseId(recipe, roleById) -> string` y `dominantSuppId(recipe, roleById) -> string`.

- [ ] **Step 1: Escribir las pruebas que fallan**

En `perito-scenarios-coverage.test.js`, con `INGS`/`SPP` reales y `useStock:false`, `profileKey:'produccion'`. El conteo es **por id presente en la receta** (misma convención que `perito-scenarios-diversity.test.js`) y va declarado en el mensaje de cada assert — contando solo el dominante los suplementos de hoy son 6, no 7, así que la convención importa.

Los helpers del archivo los escribe el implementador, todos triviales sobre el catálogo real: `seedsFor(sKey)` (llama a `generateStructuralSeeds`), `cupo(sKey)` (`cheapSeedRank(seedsFor(sKey), INGS).slice(0,300)`), `roleById(ings)` (`Map` de id → role), `baseIdsIn(seeds)` y `suppIdsIn(seeds)` (`Set` de ids por rol presentes en las recetas), y `topSuppShare(seeds)` (`{id, share}` del suplemento más frecuente).

```js
test('el cupo de Orellana gris cubre al menos 20 suplementos distintos', () => {
  const ids = suppIdsIn(cupo('p_ostreatus_gris'));
  assert.ok(ids.size >= 20, `suplementos distintos (por id en receta): ${ids.size}, esperado >= 20`);
});

test('el cupo de Orellana gris conserva al menos 30 bases distintas', () => {
  const ids = baseIdsIn(cupo('p_ostreatus_gris'));
  assert.ok(ids.size >= 30, `bases distintas (por id en receta): ${ids.size}, esperado >= 30`);
});

test('ningun suplemento ocupa mas del 30 % del cupo de Orellana gris', () => {
  const top = topSuppShare(cupo('p_ostreatus_gris'));   // { id, share }
  assert.ok(top.share <= 0.30, `${top.id} ocupa ${Math.round(top.share*100)} %, esperado <= 30 %`);
});

test('salvado_trigo entra al cupo de Orellana gris', () => {
  assert.ok(cupo('p_ostreatus_gris').some(s => s.recipe.some(r => r.id === 'salvado_trigo')));
});

test('un pool menor que el cupo se devuelve completo', () => {        // reishi: 29 semillas
  const seeds = seedsFor('reishi');
  assert.ok(seeds.length < 300);
  assert.equal(cheapSeedRank(seeds, INGS).length, seeds.length);
});

test('dos corridas con las mismas entradas dan el mismo orden', () => {
  const keys = () => cupo('p_ostreatus_gris').map(s => canonicalRecipeKey(s.recipe));
  assert.deepEqual(keys(), keys());
});

test('una semilla sin base de carbono conserva su lugar', () => {     // bucket 'sin_base'
  const solo = [{ recipe: [{ id: 'salvado_trigo', p: 100 }] }];
  assert.equal(cheapSeedRank(solo, INGS).length, 1);
});

test('el empate de dominancia se resuelve por id ascendente', () => {
  const r = [{ id: 'paja_trigo', p: 40 }, { id: 'paja_cebada', p: 40 }];
  assert.equal(dominantBaseId(r, roleById(INGS)), 'paja_cebada');
});

test('un id ausente del catalogo no lanza y cuesta cero', () => {
  const solo = [{ recipe: [{ id: 'no_existe', p: 50 }, { id: 'paja_trigo', p: 50 }] }];
  assert.equal(cheapSeedRank(solo, INGS).length, 1);
});
```

- [ ] **Step 2: Correr y verificar que fallan**

Run: `node --test perito-scenarios-coverage.test.js`
Esperado: FAIL — los tres primeros por cobertura (hoy 7 suplementos, 71 %, `salvado_trigo` ausente) y los de helpers por `dominantBaseId is not defined`.

- [ ] **Step 3: Implementar `dominantBaseId` y `dominantSuppId` en `perito-scenarios.js`**

Junto a `dominantBaseKey`, que **se conserva sin cambios** para sus demás usos. Cada uno toma el insumo de mayor `p` entre los roles que le tocan (`base_carbono`; `suplemento_n` y `suplemento_medio`), desempata por id ascendente, e ignora `p <= 0`. Sin candidatas devuelven `'sin_base'` y `'sin_supp'`.

- [ ] **Step 4: Reescribir el recorrido de `cheapSeedRank`**

Árbol de dos niveles `Map<baseId, Map<suppId, seed[]>>`. Dentro de cada par, orden por costo estimado ascendente y desempate por `canonicalRecipeKey` (la función de costo que ya existe, sin cambios). Orden de bases por su semilla más barata y desempate por id; dentro de cada base, orden de suplementos igual. Recorrido: ronda sobre las bases, y en cada visita a una base se toma la siguiente posición de su propia ronda de suplementos, avanzando de profundidad cuando esa ronda da la vuelta. El resultado sigue conteniendo todas las semillas.

Actualizar el comentario de cabecera (líneas 1472-1493): documenta el reparto por bases y la razón; debe decir ahora por qué la clave compuesta impedía que la ronda avanzara y qué resuelve el segundo nivel.

- [ ] **Step 5: Correr y verificar que pasan**

Run: `node --test perito-scenarios-coverage.test.js perito-scenarios-diversity.test.js perito-scenarios-fusion.test.js`
Esperado: PASS. Si falla una prueba de `diversity` o `fusion` que fije el **orden exacto por costo**, reescribirla con su razón en el mensaje; si falla la paridad con `legacyStructuralReference` (`fusion:206`), **detenerse**: ninguna pieza debe cambiar qué semillas se generan.

- [ ] **Step 6: Commit**

```bash
git add perito-scenarios.js perito-scenarios-coverage.test.js
git commit -m "Perito: el cupo de semillas se reparte entre bases y suplementos"
```

---

### Task 2: Mutaciones de añadir sin sesgo de costo

**Files:**
- Modify: `field-os-simulador/setas-os/perito-scenarios.js` (`makeMutations`, líneas 1013-1021)
- Test: `field-os-simulador/setas-os/perito-scenarios-coverage.test.js` (añadir)

**Interfaces:**
- Consumes: nada de la Task 1. Las dos piezas son independientes.
- Produces: `makeMutations({...}) -> mutation[]` — misma firma, mismo `addIngredientCap = 20` por defecto, mismas formas `{type:'delta'|'set', ...}`.

- [ ] **Step 1: Escribir las pruebas que fallan**

Helpers del implementador: `addMutationsFor(sKey, ings = INGS)` llama a `makeMutations` con una receta base de la especie y devuelve solo las mutaciones `type:'set'`; `roleOf(id)` y `compatibleCount(sKey)` se leen del catálogo.

```js
test('las candidatas a anadir cubren mas de un rol', () => {
  const muts = addMutationsFor('p_ostreatus_gris');   // solo type:'set'
  const roles = new Set(muts.map(m => roleOf(m.id)));
  assert.ok(roles.size >= 3, `roles cubiertos: ${[...roles].join(', ')}`);
});

test('un suplemento caro puede entrar entre las candidatas', () => {
  const ids = new Set(addMutationsFor('p_ostreatus_gris').map(m => m.id));
  assert.ok(ids.has('salvado_trigo'), 'salvado_trigo ($5.000/kg) no es candidata');
});

test('un rol sin candidatas no reduce el cupo', () => {   // p_eryngii: 0 aireadores
  assert.equal(addMutationsFor('p_eryngii').length, Math.min(20, compatibleCount('p_eryngii')));
});

test('el orden de las candidatas no depende del orden del catalogo', () => {
  const a = addMutationsFor('p_ostreatus_gris', INGS).map(m => m.id);
  const b = addMutationsFor('p_ostreatus_gris', INGS.slice().reverse()).map(m => m.id);
  assert.deepEqual(a, b);
});
```

- [ ] **Step 2: Correr y verificar que fallan**

Run: `node --test perito-scenarios-coverage.test.js`
Esperado: FAIL — hoy las 20 candidatas salen del tramo más barato del catálogo.

- [ ] **Step 3: Repartir el cupo entre roles en `makeMutations`**

`addCandidates` se agrupa por `role`; el cupo `addIngredientCap` se reparte en ronda entre los roles presentes, ordenados por nombre de rol ascendente, cost-first dentro de cada rol con desempate por id. Un rol que agota sus candidatas cede el resto del cupo a los demás, de modo que el total de mutaciones no baje respecto de hoy cuando haya candidatas suficientes. Los roles del catálogo son `base_carbono`, `aireador`, `suplemento_n`, `suplemento_medio`, `aditivo_ph`, `aditivo_estructura`, `aditivo_micronutriente`, `aditivo_arrancador`.

El resto de `makeMutations` no cambia: `roleCaps`, `value = Math.min(stepPct*2, cap)`, las mutaciones `delta` y los filtros de `locked`/`useStock` quedan igual.

- [ ] **Step 4: Correr y verificar que pasan**

Run: `node --test perito-scenarios-coverage.test.js perito-scenarios-diversity.test.js perito-scenarios-fusion.test.js`
Esperado: PASS.

- [ ] **Step 5: Commit**

```bash
git add perito-scenarios.js perito-scenarios-coverage.test.js
git commit -m "Perito: las candidatas a anadir se reparten entre roles, no por precio"
```

---

### Task 3: Evidencia, build y suite completa

**Files:**
- Modify: `field-os-simulador/setas-os/sw.js` (solo la línea `CACHE_VERSION`, estampada por `build.js`)

**Interfaces:**
- Consumes: el código de las Tasks 1 y 2.
- Produces: nada que otra tarea use. Es la tarea de entrega.

- [ ] **Step 1: Medir el presupuesto antes y después**

Correr sobre el catálogo real, `p_ostreatus_gris` sin bodega, y anotar las cuatro cifras: número de semillas generadas, ms de generación, ms de `cheapSeedRank`, y `evaluationCount` de `searchScenarios`. La línea base es 37.576 semillas / 566 ms / 68 ms. Se publica el número medido; no se afirma «sin impacto».

- [ ] **Step 2: Correr los informes del Perito**

Run: `npm run perito:regression` y `npm run perito:drift`
Esperado: `perito:regression` devuelve `NO_CORPUS` (`ground-truth-fixtures.json` no existe). Eso **no es una validación**: se reporta como lo que es —no hay corpus, `analyze()` no cambió, y por eso la exactitud por lote no se ve afectada por construcción—. `perito:drift` sí produce evidencia y su salida se adjunta.

- [ ] **Step 3: Correr la suite y comparar contra la línea base**

Run: `npm run test:unit`
Esperado: 15 fallos, exactamente los de `/tmp/claude-0/s/824643133068/scratchpad/baseline-fails.txt`. Cualquier otro es una regresión propia: arreglarla antes de seguir.

- [ ] **Step 4: Reconstruir el bundle y la versión del service worker**

Run: `node build.js`
`perito-scenarios.js` no es fuente JSX, pero sí asset de runtime: `build.js` re-estampa `CACHE_VERSION` en `sw.js` desde el hash de los assets, y sin eso el cambio no llega a un dispositivo con la app ya cacheada.

- [ ] **Step 5: Correr las compuertas**

Run: `npm run test:gates`
Esperado: PASS.

- [ ] **Step 6: Commit**

Commitear lo que `build.js` haya cambiado, que debería ser solo `sw.js`: ninguna fuente JSX se tocó, así que `simulador-app.js` tiene que salir byte a byte igual. Si el bundle cambió, **detenerse** y averiguar por qué antes de commitear.

```bash
git status --short
git add sw.js
git commit -m "Build: estampar la version de cache tras el cambio del pre-rank"
```
