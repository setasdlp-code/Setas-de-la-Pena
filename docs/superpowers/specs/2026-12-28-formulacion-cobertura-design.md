# Formulación: cobertura del espacio de recetas — design

Date: 2026-12-28 · Owner: Sebastián · Status: Approved 2026-12-28

## Intent and why

Las recomendaciones de formulación del Perito salen casi todas de la misma esquina del
catálogo, y la razón no está en el modelo: está en cómo se recorta el espacio de semillas
antes de que el modelo evalúe nada.

Medido sobre Orellana gris (`p_ostreatus_gris`, 78 insumos compatibles, 34 bases,
32 suplementos), sin bodega:

```
generateStructuralSeeds → 37.576 semillas
structuralSeedCap = 300 → sobrevive el 0,8 %
bases distintas en el cupo:        30 de 34
suplementos distintos en el cupo:   7 de 32
estierc_gallina_deshid ocupa       213 de 300 semillas (71 %)
```

`cheapSeedRank` reparte el cupo en ronda entre bases, y el equipo ya documentó por qué
(`perito-scenarios.js:1482-1493`). Pero la clave de grupo es `dominantBaseKey`, que para los
modos de dos bases produce claves **compuestas** (`hemp_hurds+papel_periodico`): salen **588
grupos** para un cupo de 300, así que la ronda **nunca pasa de la ronda 0**. Cada grupo que
sobrevive aporta exactamente una semilla y lo que decide todo es el orden *entre* grupos, por
su miembro más barato. Por eso el 71 % del cupo lleva gallinaza deshidratada a $300/kg: es la
más barata dentro de casi todos los grupos. El «cost-first dentro del grupo» que el código
describe no llega a observarse nunca.

La consecuencia concreta: **`salvado_trigo` ($5.000/kg) no entra nunca al cupo**, aunque sí
está en el pool de 37.576. Es el suplemento con el que El Sebaaly et al. 2024 —el propio
benchmark de literatura de este repositorio (`perito-literature-benchmark.js`)— construye sus
sustratos al 20 %. El Perito no puede proponer la receta de referencia de su propia
bibliografía sin que la persona la escriba a mano.

El mismo sesgo está en la búsqueda local: `makeMutations` ordena las candidatas a añadir por
costo ascendente y corta en `addIngredientCap = 20` de 78 compatibles
(`perito-scenarios.js:1013-1021`). El beam tampoco puede llegar a lo que las semillas no
trajeron.

### Una premisa que resultó falsa

Un borrador anterior de este diseño afirmaba que todas las semillas nacen clavadas en el C:N
ideal, de modo que el factor de C:N quedaría saturado y la EB dejaría de distinguir
candidatas. **Medido, es falso.** El solver en forma cerrada apunta a `T_ideal` solo en el
modo 1b1s; los modos 2b1s y 1b2s y las variantes `_step` no caen en él, y una vez que el cupo
se reparte entre bases y suplementos, el C:N que llega a `evaluate()` ya recorre 27,4–53,8
con 26 valores distintos. No hay nada que desaturar. La pieza que ampliaba el barrido de C:N
queda descartada con su evidencia en §Descartado.

## Goals

- Que el cupo de semillas cubra el espacio de formulación en **dos ejes** —base dominante y
  suplemento dominante— en lugar de uno solo, sin ampliar el presupuesto de evaluaciones.
- Que `salvado_trigo` y los demás suplementos puedan aparecer en un Escenario cuando el
  modelo los prefiere, sin que su precio los elimine antes de evaluarlos.
- Que el costo decida **dentro** de cada estrato y en el ranking final, donde es un criterio
  legítimo y declarado, no en la generación, donde es invisible.
- Que la cobertura de bases que hoy existe no se pierda al ganar cobertura de suplementos.
- Determinismo preservado: mismo catálogo y mismas entradas, mismas semillas y mismo orden.

## Non-goals

- **No se toca `analyze()`.** Ni la fórmula de EB, ni los factores, ni un valor del catálogo
  de especies. La compuerta de `substrate-analysis.js` exige `npm run perito:regression` con
  el delta de `meanAbsErrorEB`, y `ground-truth-fixtures.json` no existe (`NO_CORPUS`): hoy
  no hay con qué acreditar un cambio de exactitud. Este trabajo cambia **qué recetas se
  evalúan**, no cómo se evalúa cada una.
- **No se editan `selectRecommended`, `scoreRecipe`, `assessSeverity`, `detectSeverity` ni
  los pesos de `scoring.js`.** (Redacción corregida: el non-goal anterior decía que «la
  selección de Escenarios no cambia», lo que contradecía el objetivo mismo del trabajo —que
  aparezcan Escenarios que hoy no aparecen. Lo que no se edita es el código de selección y
  sus pesos, que es lo verificable. ADR-0004 prohíbe que la **evidencia de producción**
  alimente el ranking, no que cambie el pool de candidatas.)
- La evidencia de producción no entra al ranking (ADR-0004). Ninguna ruta nueva lee
  `historicalEvidence` ni `productionLearning`.
- No se emite ni se cambia ningún nivel de confianza, en ninguna de las tres escalas
  (ADR-0007). Ninguna pieza toca `buildUncertainty` ni el bloque de procedencia.
- No se promueve CRA. `cra` es un ordinal 0–5 sin fuente en la KB y sin equivalencia
  publicada a kg de agua (`substrate-catalog.js:48`); no entra a la EB, ni al puntaje, ni al
  agua de hidratación. Queda documentado como hueco en §Open questions.
- No se corrige el catálogo. Las 13 composiciones de plantilla y los parámetros sin fuente
  (ADR-0016) son cambios de parámetro de operación y necesitan autorización con fuente.

## Anti-goals

- Que el Perito recomiende recetas caras **porque** son caras, o que la persona pierda de
  vista cuál puede pagar. La cobertura es para que el modelo elija entre más opciones.
- Que ampliar la cobertura vuelva la búsqueda tan lenta que deje de usarse en el campo.
- Que esto se presente como una mejora de exactitud. No lo es, y no hay corpus para
  afirmarlo.
- Que el orden de los Escenarios cambie por una razón que la persona no pueda ver.

## Constraints

- `evaluate()` (analyze + `SetasScoring`) es el costo dominante; `structuralSeedCap = 300`
  existe para acotarlo. El presupuesto no cambia: lo que cambia es a qué se gasta. Medido,
  la generación y el pre-rank quedan igual (566 ms y 68 ms sobre el catálogo real), porque
  ninguna pieza aumenta el tamaño del pool.
- `perito-scenarios-diversity.test.js` y `perito-scenarios-fusion.test.js` fijan el
  comportamiento actual. Las pruebas que fijen el invariante («el cupo se reparte entre
  bases») se conservan; las que fijen el orden exacto por costo se reescriben con su razón.
  **La paridad con `legacyStructuralReference` (`fusion:206`) no se toca**: ninguna pieza
  cambia qué semillas se generan, solo cuáles sobreviven al cupo.
- Determinismo: sin aleatoriedad. La estratificación es un recorrido ordenado.
- `npm run test:unit` (~5 s) debe pasar; `node build.js` reconstruye el bundle.

## Approaches

**A. Subir `structuralSeedCap`.** Rechazada: con 37.576 semillas haría falta un cupo dos
órdenes de magnitud mayor para que el costo dejara de mandar, y el cupo existe porque
`evaluate()` no aguanta eso.

**B. Añadir el suplemento a la clave de grupo, plana.** Rechazada por medición: sube los
suplementos a 32 y baja el máximo a 21 %, pero **las bases distintas caen de 30 a 24**,
porque 4.264 grupos planos para un cupo de 300 reparten peor el eje que ya funcionaba.

**C. Reparto jerárquico: ronda entre bases dominantes; dentro de cada base, ronda entre
suplementos dominantes; dentro de cada par, costo ascendente.** La clave de base pasa de la
combinación de bases a la **base dominante única** (mayor `p`), que son ≤ 34 buckets en vez
de 588, así que la ronda sí avanza. **Elegida.** Medido sobre el catálogo real:

| Especie | | bases | suplementos | máx. 1 supp | `salvado_trigo` |
|---|---|---:|---:|---:|:--:|
| gris (37.576 semillas) | hoy | 30/34 | 7/32 | 71 % | no |
| | C | **34/34** | **24/32** | **18 %** | **sí** |
| shiitake (1.520) | hoy | 14 | 9 | 72 % | sí |
| | C | 14 | 10 | **33 %** | sí |
| melena (3.308) | hoy | 14 | 7 | 97 % | sí |
| | C | 14 | **13** | **50 %** | sí |
| reishi (29) | hoy | 4 | 2 | 100 % | no |
| | C | 4 | 2 | 100 % | no |

Reishi no cambia y no debe cambiar: su pool (29 semillas) cabe entero bajo el cupo, así que
no hay nada que seleccionar. Es la comprobación de que la pieza solo actúa donde el cupo
realmente recorta.

**D. Corregir aguas abajo, en `selectRecommended`.** Rechazada: lo que el pre-rank descarta
nunca llega a `evaluate()`, así que ninguna lógica posterior puede recuperarlo — es el
argumento que `perito-scenarios.js:1487-1491` ya da para las bases, y vale igual para los
suplementos.

## Design

Dos piezas. Son independientes entre sí.

### 1. Reparto jerárquico del cupo de semillas (`cheapSeedRank`)

- Clave de primer nivel: **base dominante única** — el insumo de rol `base_carbono` con mayor
  `p`, desempate por id ascendente, `'sin_base'` cuando no hay. Sustituye a `dominantBaseKey`
  **solo dentro de `cheapSeedRank`**; `dominantBaseKey` se conserva para sus demás usos.
- Clave de segundo nivel: **suplemento dominante** — mayor `p` entre `suplemento_n` y
  `suplemento_medio`, desempate por id ascendente, `'sin_supp'` cuando no hay. Las semillas
  sin suplemento forman así su propio grupo y no desaparecen.
- Orden de bases: por su semilla más barata, desempate por clave. Orden de suplementos dentro
  de cada base: igual. Orden dentro de cada par: costo ascendente, desempate por
  `canonicalRecipeKey`. Recorrido: ronda entre bases; en cada visita a una base, la siguiente
  posición de su ronda interna de suplementos.
- Todo se lee de la semilla sin llamar a `analyze()` ni al scoring, igual que hoy.

### 2. Generación de mutaciones sin sesgo de costo (`makeMutations`)

`addCandidates` deja de ordenarse por costo ascendente a secas. El cupo
`addIngredientCap = 20` se reparte en ronda entre roles, cost-first dentro de cada rol; un rol
con menos candidatas que su parte cede el resto. Efecto buscado: que el beam pueda probar un
suplemento caro cuando la receta lo necesita, no solo los 20 insumos más baratos.

### Vocabulario

Formulador, Perito, Escenario, Lote (`CONTEXT.md`). Nada de «óptimo», «mejor» o «siempre»
sobre un parámetro de cultivo. La ampliación de cobertura se describe como lo que es —más
recetas evaluadas— y nunca como mayor exactitud.

## Descartado, con su evidencia

**Barrido de la ventana de C:N sin bodega.** Estaba en el borrador como pieza 3. Descartado
por tres medidas:

1. El problema que decía resolver no existe: el cupo ya recorre C:N 27,4–53,8 (26 valores
   distintos) una vez repartido jerárquicamente.
2. Como estaba escrito no habría producido ni una semilla nueva: el sufijo `|T${T}` del
   `enumKey` del `tried` es condicional a `useStock` en los tres modos
   (`perito-scenarios.js:399, 478, 560`), así que cambiar `targetPoints` sin tocar la clave
   de enumeración deja 37.576 semillas idénticas. Corregir esa clave sí rompería la paridad
   con `legacyStructuralReference`, que fija `T = cn_optimal.ideal` para la ruta sin bodega.
3. Lo que el barrido aporta es peor, no mejor: la mediana de C:N del cupo pasa de 38,8 a
   54,1 —**fuera** de la ventana publicada 25–50—, es decir, a la región donde `analyze()`
   declara que extrapola; la EB mediana baja de 118,7 a 93,6; y el pool pasa de 37.576 a
   1,53 M de semillas con 7,9 s solo de generación, de frente contra el anti-goal de la
   usabilidad en campo.

**Balance de agua por Escenario.** También del borrador. `resultingMoisturePct`,
`waterExcessKg` e `isOverhydrated` existen (`simulador-app.jsx:348-351`) pero no se renderizan
en ningún `.jsx`, y `calcBatch` se llama una sola vez en todo el código
(`simulador-app.jsx:3665`), con parámetros de lote que un Escenario no tiene. Exponerlos por
Escenario obliga a llamar `calcBatch` por candidata, que contradice el «no se recalcula el
agua» del propio borrador. Es un trabajo aparte, sobre la Mesa de Mezcla, no sobre la
cobertura de la búsqueda.

## Validation

- `npm run test:unit` en verde; `node build.js`; `npm run test:gates`.
- Pruebas nuevas en `perito-scenarios-coverage.test.js`, sobre invariantes y no sobre orden.
  Con el catálogo real, `p_ostreatus_gris`, sin bodega, cupo 300 — umbrales por debajo de lo
  medido, para que la prueba falle ante una regresión y no ante un cambio de catálogo:
  - **≥ 20 suplementos distintos** (medido 24; hoy 7).
  - **≥ 30 bases distintas** (medido 34; hoy 30 — la cobertura de bases no se sacrifica).
  - **ningún suplemento por encima del 30 %** del cupo (medido 18 %; hoy 71 %).
  - `salvado_trigo` presente en al menos una semilla del cupo.
  - reishi (pool 29 < cupo) devuelve exactamente el mismo conjunto que hoy.
  - Convención declarada en el mensaje de cada assert: se cuenta **por id presente en la
    receta**, igual que la prueba existente de `diversity:532`. (Contando solo el dominante,
    los suplementos de hoy son 6, no 7; por eso la convención va escrita.)
- Determinismo: dos corridas con las mismas entradas dan la misma lista en el mismo orden.
- Presupuesto: se reporta `evaluationCount` y el tiempo medido de generación y pre-rank
  antes y después. No se afirma «sin impacto»: se publica el número.
- `npm run perito:regression` **y `npm run perito:drift`** (AGENTS §4 exige los dos cuando
  cambia lo que se recomienda; el drift es la evidencia que sí se puede producir sin corpus).
  Con `NO_CORPUS` no se declara validación: se declara que no hay corpus, que `analyze()` no
  cambió, y que por eso la exactitud por lote no se ve afectada por construcción.

## Left to the builder

- La regla exacta de reparto por rol en la pieza 2 (`floor(20/nRoles)` con cesión del
  sobrante, u otra), mientras sea determinista e independiente del orden del catálogo.
- Si el helper de suplemento dominante se expone en el `api` o queda interno.
- Las etiquetas de semilla no cambian en ninguna pieza.

## Calls made by the author (review them while you read)

Resueltas sin consultar, tras el informe del revisor:

1. **Jerárquico en vez de clave plana** (bloqueantes 1 y 2 del revisor): la clave plana
   habría bajado las bases de 30 a 24. Medido antes de elegir.
2. **Base dominante única en vez de combinación**: es lo que vuelve ≤ 34 los buckets y hace
   que la ronda avance; con la clave compuesta el reparto jerárquico da un resultado
   idéntico al actual (lo probé: 213 gallinaza, 7 suplementos).
3. **Pieza de C:N descartada** en vez de escalada: la premisa era falsa y el remedio empeora
   la cifra. Era parte de lo aprobado; por eso va con su medición, no con un argumento.
4. **Pieza de agua descartada**: no hay de dónde sacar los números por Escenario sin violar
   su propio non-goal.
5. **`perito:drift` añadido** a la validación; **non-goal de selección reformulado** a lo
   verificable (contradicciones 2 y 3 del revisor).
6. **Helper, convención de conteo y ubicación de las pruebas** como propuso el revisor.

## Open questions

- **CRA sin escala.** El catálogo trae un ordinal 0–5 sin fuente y la KB no tiene retención
  medida por insumo. Mientras no la haya, el agua recomendada es la misma para mezclas de
  estructura muy distinta y la prueba de Field Capacity (`substrate_library.md:165`) queda
  como única defensa. Propuesta, no aplicada.
- **Hacer la EB sensible a la estructura** (retención, granulometría, densidad aparente)
  exige tocar `analyze()` y por lo tanto el corpus. Propuesto y en espera.
- **Qué ocupa el lugar de la pieza descartada**, si quieres que este trabajo siga pesando
  tres cosas y no dos.
