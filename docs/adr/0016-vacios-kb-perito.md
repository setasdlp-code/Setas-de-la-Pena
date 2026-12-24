# ADR-0016: Revisión de `paramProvenance` contra las fichas de la KB

Status: Accepted
Date: 2026-12-22
Amends: ADR-0012 (B4, `paramProvenance`)

## Contexto

B4 (ADR-0012) añadió `paramProvenance` al catálogo de especies: una marca por parámetro que
dice que la KB no respalda ese valor, con tres clases — `sin_ficha_kb`, `sin_fuente` y
`en_conflicto_con_kb`. Las marcas se pusieron a mano y nunca se revisaron contra las fichas
que citan. Esta revisión las cotejó una por una
(`knowledge_base/09_research/auditoria_vacios_parametros_perito_2026-12-22.md`, DOC-0175).

Dos de nueve estaban mal puestas, y en direcciones opuestas: una inventaba un conflicto que no
existe y otra callaba uno que sí.

## Decisión

Cambios de metadatos; **ningún valor de operación se modifica**.

- **`p_djamor_rosa.ph`: `en_conflicto_con_kb` → `sin_fuente`.** El 7,0 de
  `pleurotus_djamor.md`:78 es el pH del medio de cultivo madre (PDA/MEA, guide_002), no el del
  sustrato, así que no contradice el `ph_optimal` 5,5–6,5 de la aplicación. No había conflicto
  sino ausencia de dato. En la KB, la fila pasa a llamarse «pH del medio de cultivo» y advierte
  que no es el del sustrato: corrección verificable, restituye lo que la fuente citada dice.
- **`lions_mane.eb`: `sin_fuente` → `en_conflicto_con_kb`.** `hericium_erinaceus.md`:156 no
  omite la EB, la niega: «No se mantienen rangos universales de BE». El 50–160 de la aplicación
  no aparece en la KB y contradice esa posición. Además las notas del catálogo prometían
  «Master Mix … = sustrato óptimo, EB 150–180 %» — un rango de rendimiento con «óptimo», que
  las reglas de evidencia prohíben sin medición; reescritas para citar la posición de la ficha.
- **`p_ostreatus_blanco`: nombre científico rotulado como comercial.** *Pleurotus florida* Eger
  consta como sinónimo de *P. pulmonarius* (Fr.) Quél. en el backbone de GBIF (clave 7664784,
  consultada 2026-12-22), no como especie aceptada. La nota lo recoge. **No se renombró la
  especie ni se tocaron sus rangos**: afirmar qué especie es la blanca de Tenjo exige
  identificar la cepa.
- **Preguntas abiertas F05–F08** en `unresolved_questions.md`: identidad de la blanca, pH de
  sustrato de djamor, EB de melena, y si enoki y nameko siguen siendo líneas exploratorias
  (`multispecies_source_map_2026-08-03.md`:38,52 las clasifica como biblioteca exploratoria sin
  plan de producción; no tienen ficha, cepa ni mercado, y la aplicación les asigna los cuatro
  rangos).
- **Trece ingredientes con composición de plantilla**, documentados en conjunto por primera
  vez: se reparten en cinco tripletas idénticas de C:N/%N/%C entre materiales sin relación
  botánica (kikuyo, paja de soya, estiércol equino y rastrojo de fríjol comparten 25/1,8/45).
  Las notas del catálogo ya lo decían uno por uno; el patrón solo se ve en conjunto.

`substrate-diagnosis-ui.test.js` fija las tres correcciones para que una marca no vuelva a
decir algo distinto de lo que dice su ficha.

## Lo que esto no hace

No mide nada y no mejora la exactitud del Perito. Corrige lo que la aplicación dice sobre el
respaldo de sus propios números. Cambiar cualquiera de los valores señalados —el 50–160 de
melena, los rangos propios de blanca, las trece composiciones— es un cambio de parámetro de
operación y necesita autorización explícita del propietario, con su fuente. Esos cambios
quedan propuestos, no aplicados.

`perito:regression` sigue en 1 (`NO_CORPUS`).
