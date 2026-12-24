---
title: "Auditoría de vacíos de parámetros del Perito — 2026-12-22"
document_id: DOC-0175
category: research
load_priority: on_request
last_reviewed: 2026-12-22
confidence: high
primary_sources:
  - GBIF Backbone Taxonomy (clave 7664784, consultada 2026-12-22)
  - ../01_species/hericium_erinaceus.md
  - ../01_species/pleurotus_djamor.md
  - multispecies_source_map_2026-08-03.md
related_documents:
  - unresolved_questions.md
  - ../../docs/adr/0016-vacios-kb-perito.md
  - ../../field-os-simulador/setas-os/substrate-catalog.js
status: active
---

# Resumen ejecutivo

El catálogo de especies de Setas OS marca con `paramProvenance` los parámetros sin respaldo en
la KB. Esta auditoría revisó cada marca contra la ficha que cita y revisó además los
ingredientes con composición estimada. **No cambia ningún valor de operación.** Encontró dos
marcas mal puestas, una afirmación taxonómica que no se sostiene, una afirmación de
rendimiento que contradice su propia ficha, y trece ingredientes cuya composición parece
plantilla y no medición.

Nada de lo aquí registrado acredita un valor local. Las correcciones aplicadas son de clase
«corrección verificable» (metadatos bibliográficos y el nombre de una magnitud) y de clase
«investigación» (este documento y las preguntas F05–F08). Cambiar un rango de operación sigue
necesitando autorización explícita.

# Hallazgos

## H1 — El pH de *P. djamor* en la KB es el del medio de cultivo, no el del sustrato

`pleurotus_djamor.md`:78 traía la fila «pH | 7,0 | Dato del boletín» dentro de la tabla
«Cultivo madre y spawn — guide_002», cuyas filas describen el medio (PDA o MEA) a 25 ± 2 °C.
La aplicación usa `ph_optimal` 5,5–6,5 para el **sustrato**, y la marca decía
`en_conflicto_con_kb` comparando ambas cifras.

No son la misma magnitud, así que no hay conflicto: hay ausencia de dato. Dos efectos:

- La fila de la ficha ahora dice «pH del medio de cultivo» y advierte que no es el del sustrato
  (corrección verificable: restituye lo que la fuente citada dice).
- La marca pasa a `sin_fuente`, que es lo que ocurre: la ficha no documenta pH de sustrato.

Queda abierta como F06.

## H2 — La KB no calla la EB de melena: la niega

`hericium_erinaceus.md`:156 dice «No se mantienen rangos universales de BE. La eficiencia
biológica debe calcularse con masa seca inicial documentada», y la cifra 50–160 de la
aplicación no aparece en ninguna parte de la KB. La marca decía `sin_fuente`, que sugiere un
hueco por llenar; lo que hay es una contradicción con la posición de la ficha.

Además, las notas del catálogo afirmaban «Master Mix … = sustrato óptimo, EB 150–180 %»: un
rango de rendimiento con el calificativo «óptimo», que las reglas de evidencia prohíben sin
medición. La ruta Master Mix sí está en la ficha (`hericium_erinaceus.md`:145) como referencia
principal; el rango no.

Aplicado: marca a `en_conflicto_con_kb` y notas reescritas para citar la posición de la ficha
en lugar de prometer rendimiento. El valor 50–160 **no se tocó**: cambiarlo es un cambio de
parámetro de operación. Queda abierta como F07.

## H3 — «*Pleurotus florida*» no es una especie aceptada

La entrada «Orellana Blanca» declaraba `scientific: 'Pleurotus florida'`. En el backbone
taxonómico de GBIF, *Pleurotus florida* Eger consta como **sinónimo**, con nombre aceptado
*Pleurotus pulmonarius* (Fr.) Quél. (clave 7664784, consultada 2026-12-22). Literatura del
género describe además que «*P. ostreatus* var. florida» se confunde habitualmente con
cultivos de *P. ostreatus*.

La KB no tiene ficha para esta entrada, y sus cuatro rangos (C:N 25–45, N 1,0–2,0, pH 6,0–7,0,
EB 80–120) son heredados y distintos de los de orellana gris sin ninguna fuente que justifique
la separación. Es decir: la aplicación formula para blanca con un juego de parámetros propio,
atribuido a una especie que no existe con ese nombre.

Aplicado: el campo queda rotulado como nombre comercial y la nota recoge el estado
taxonómico. **No se renombró la especie ni se tocaron los rangos**: afirmar que la blanca de
Tenjo es *P. pulmonarius* requiere identificar la cepa, no releer catálogos. Queda abierta
como F05.

## H4 — Enoki y nameko están en el catálogo sin ser líneas de producción

`multispecies_source_map_2026-08-03.md`:38 clasifica *Flammulina* y *Pholiota* como
«biblioteca exploratoria, no plan de producción», y :52 añade que requieren cepas, mercado y
arquitectura de cultivo propios. No tienen ficha en `01_species/`, ni cepa, ni mercado. La
aplicación les asigna los cuatro rangos completos y nameko aparece además en la regla de
esterilización obligatoria (DEC-033 nombra la especie).

No se inventan parámetros para ellas: con la evidencia disponible, lo correcto es decidir si se
retiran del catálogo o se marcan como exploratorias en la interfaz. Queda abierta como F08.

## H5 — Trece ingredientes comparten composición en cinco tripletas

Entre los 88 ingredientes del catálogo, 14 llevan `compositionStatus: 'estimated'`. Uno
(`pellets_weber_hickory`) tiene procedencia declarada y proxy de análisis. Los otros 13 se
reparten en cinco tripletas idénticas de C:N, %N y %C entre materiales sin relación botánica:

| C:N / %N / %C | Ingredientes |
|---|---|
| 25 / 1,8 / 45 | kikuyo, paja de soya, estiércol equino, rastrojo de fríjol |
| 30 / 1,5 / 45 | cáscara de plátano, cascarilla de quinua |
| 35 / 1,3 / 46 | hoja de plátano seca, cáscara de cacao |
| 45 / 1,0 / 45 | cáscara de aguacate, tallo de rosa, residuo de clavel |
| 18 / 2,5 / 45 | pulpa de cacao, sustrato agotado de champiñón (SMS) |

Que una gramínea forrajera, una paja de leguminosa, un estiércol y un rastrojo compartan los
tres valores con cinco cifras exactas no es una coincidencia de la naturaleza: es una
plantilla. Las notas del catálogo ya lo decían ingrediente por ingrediente; aquí queda el
conjunto, que es lo que hace evidente el patrón.

Estos valores entran en el C:N y el %N de la mezcla, y de ahí a la EB predicha. Cualquier
receta que los use arrastra ese supuesto. Resolverlos exige análisis bromatológico o una
fuente publicada por material, y cada sustitución es un cambio de parámetro de operación.

**Seguimiento (2026-12-22):** `composicion_ingredientes_placeholder_2026-12-22.md` (DOC-0176)
busca una fuente por material y propone qué hacer con cada uno. Resultado: dos se confirman
(kikuyo y cáscara de cacao), cinco se corrigen —el mayor es el sustrato agotado, con N medido
0,50–0,69 % frente al 2,5 % del catálogo— y cinco siguen sin fuente publicada.

# Acción correctiva mínima por hallazgo

| Hallazgo | Acción aplicada aquí | Acción pendiente | Autorización que exige |
|---|---|---|---|
| H1 | Fila de la ficha renombrada; marca a `sin_fuente` | Documentar pH de sustrato de djamor si se abre piloto | Ninguna / canónica cuando haya dato |
| H2 | Marca a `en_conflicto_con_kb`; notas sin promesa de rendimiento | Decidir qué hacer con el 50–160 heredado | Canónica (parámetro de operación) |
| H3 | Nombre rotulado como comercial; estado taxonómico en la nota | Identificar la cepa; decidir si blanca conserva rangos propios | Canónica |
| H4 | Registrado como F08 | Retirar del catálogo o marcar exploratorias en la interfaz | Decisión del propietario |
| H5 | Tripletas documentadas en conjunto; fuente por material en DOC-0176 | Aplicar la hoja de aprobación de DOC-0176; análisis CHN de los insumos reales | Canónica por ingrediente |

# Lo que esta auditoría no hace

No mide nada. No valida ningún rango. No mejora la exactitud del Perito: corrige lo que la
aplicación **dice** sobre el respaldo de sus propios números, que antes era inexacto en dos
marcas, y deja asentado dónde faltan datos. `perito:regression` sigue en `NO_CORPUS`.
