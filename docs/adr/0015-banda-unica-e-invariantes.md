# ADR-0015: Modelo de EB `eb-heuristic-19` — una sola banda de incertidumbre, castigo continuo por N e invariantes del modelo

Status: Accepted
Date: 2026-12-19
Amends: ADR-0004 (hash de `scoring.js`), ADR-0007 (banda pública), ADR-0012 (castigo por N excesivo)

## Contexto

Tres defectos demostrables sin un solo lote medido.

**1. Dos bandas que no coincidían.** `analyze()` calcula un coeficiente de variación que
crece con cada penalizador activo (base 18 %, hasta 40 %: pH, aireación, digestibilidad,
incompatibilidad, autoclave) y publica `ebLow`/`ebHigh`. `scoring.js` mostraba otra banda,
`±max(15 pp; 20 % del central)`, que ignoraba ese CV por completo:

| Receta | Banda de `analyze()` | Banda visible |
|---|---|---|
| `shiitake_clasico` | 42–83 | 47–77 |
| `orellana_gris_basica` | 71–125 | 78–118 |
| `reishi_especialista` | 9–18 | 0–28 |

Una receta con tres penalizadores activos mostraba la misma anchura relativa que una en
óptimo, y el piso fijo de 15 pp significaba ±100 % en reishi (rango de EB 5–20) y ±15 % en
orellana gris. El usuario veía la banda estrecha; el modelo decía otra cosa en el mismo
objeto. La bandera `ebExtrapolated` de C8 tampoco llegaba a la banda.

**2. El castigo por N excesivo era un escalón.** Con `nMax` 1,5 (umbral 1,15·nMax = 1,725),
una receta con N 1,7172 predecía 71,2 de EB y otra con N 1,7256 predecía 31,7: el modelo
afirmaba conocer el punto de colapso con tres decimales, cuando el umbral mismo es un
múltiplo redondo sin medición detrás. Era la última discontinuidad del modelo y la mayor
(más de la mitad de la EB en 0,008 puntos de N).

**3. Las pruebas fijaban cifras, no propiedades.** El modelo ya tuvo un defecto de forma en
producción: con sobre-suplementación el umbral subía y el castigo bajaba, de modo que la
receta con **más** salvado puntuaba por encima de la misma con menos (corregido en
`eb-heuristic-4`). Ese error no lo detecta un número congelado; lo detecta una invariante.

## Decisión

- **C10 — una sola fuente de incertidumbre.** `analyze()` expone `ebCv` y `buildUncertainty`
  lo usa como ancho de la banda visible. El piso deja de ser 15 pp absolutos y pasa a ser
  `EB_BAND_RANGE_FLOOR` (8 %) del rango de EB de la especie, porque un piso fijo dice cosas
  distintas según el rango. Además `ebCv` sube 0,06 en la región de extrapolación
  (`ebExtrapolated`, C8), donde la cifra sale de la cola del factor y no de su tramo
  respaldado.
- **C11 — castigo continuo por N excesivo.** El factor baja de 1 en el umbral a
  `EXCESS_N_FACTOR_FLOOR` (0,45, el valor del escalón anterior) a lo largo de una rampa de
  `EXCESS_N_RAMP` (15 % del umbral, el mismo margen con que el umbral se separa de `nMax`), y
  se queda en el suelo pasada la rampa. **La bandera `trichoderma` no cambia:** sigue
  encendiéndose en el umbral, así que el aviso de colapso y el riesgo son los mismos. Lo
  continuo es la cantidad, no la alerta.
- **Invariantes como pruebas** (`perito-model-invariants.test.js`, 9 pruebas): ningún
  modificador premia (todos en (0, 1]); la EB nunca es NaN, infinita ni negativa y la banda
  siempre contiene el central; ninguna receta de referencia supera el `eb_optimal` de su
  especie; el castigo por N y la curva de dosis son continuos en su umbral, monótonos y
  acotados; escalar la receta solo cambia la EB por el castigo de balance; el orden del
  listado de ingredientes no altera el resultado; un pH medido dentro del rango nunca predice
  menos que uno fuera. La prueba de escalones recorre el suplemento de 0 a 60 % en pasos de
  0,01 % y exige que ningún paso mueva la EB más de 1,5 puntos.

## Efecto medido

Benchmark de literatura: el error no cambia (6,84 pp por caso, −0,91 firmado, máximo 8,88),
la cobertura sigue en **4 de 4** y el ancho medio **baja de 29,0 a 27,8 pp**. Es decir, la
banda se estrecha y no pierde cobertura, y además ya varía con los penalizadores: roble
±18 % y eucalipto ±24 % (extrapolado, C:N 71,4 fuera del rango 35–70), donde antes ambos
mostraban ±20 %.

`perito:drift` contra `c4f1d6b`: **sin deriva** en las 27 recetas de referencia. Ninguna
cruza el umbral de N, así que C11 no las toca; C10 solo cambia la banda, que el reporte de
deriva no compara. Las 27 bandas visibles ahora coinciden exactamente con las de `analyze()`.

Dos invariantes fallaron al escribirlas y una era un error mío, no del modelo: escalar la
receta sí cambia la EB, por el castigo de balance fuera de 95–105, que es un defecto real de
formulación. La prueba quedó escrita contra esa propiedad exacta (`eb × 0,95`), de modo que
cualquier otra diferencia por escalado falla.

## Lo que esto no es

Ninguna de estas tres cosas mejora la exactitud: C10 no mueve el valor central, C11 no toca
ninguna receta de referencia y las invariantes no predicen nada. Lo que hacen es que la
incertidumbre mostrada sea la que el modelo calcula, que no haya un punto donde la cifra
salte a la mitad, y que la próxima inversión de forma falle una prueba en vez de llegar a
producción.

`ground-truth-fixtures.json` sigue sin existir y `perito:regression` sale 1 (`NO_CORPUS`):
**no validado con corpus de campo.**

## Verificación

Unit 2460 y gates 19 en verde, bundle reconstruido, `scoring.js` rehasheado en
`scoring-integrity.test.js` con la nota del cambio (ADR-0004), baseline del Formulador
regenerado (40 líneas: solo bandas).
