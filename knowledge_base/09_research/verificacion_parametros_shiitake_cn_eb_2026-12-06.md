---
title: "Verificación de parámetros de shiitake: C:N, nitrógeno del roble, BE, reparto de oleadas, calcio e inmersión (2026-12-06)"
document_id: DOC-0163
category: research
load_priority: selective
last_reviewed: 2026-12-06
confidence: medium
status: active
primary_sources:
  - "El Sebaaly et al. 2024, PLoS One 19(11):e0309787, PMC11575786 (texto completo)"
  - "Xu et al. 2020, RSC Adv. 10:9798, doi 10.1039/c9ra10405d (texto completo, tablas 1–2)"
  - "Gao et al. 2020, Sci. Rep. 10:1814, doi 10.1038/s41598-020-58778-x (texto completo, tabla 1)"
  - "Desisa et al. 2023, J. Fungi 9:811, doi 10.3390/jof9080811 (texto completo)"
  - "Forest Research 1993, Technical Paper 4 (contenido de carbono de maderas por análisis directo)"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../01_species/pleurotus_ostreatus.md
  - ../02_substrates/supplementation.md
  - ../06_operations/production_schedule.md
  - unresolved_questions.md
  - ../../docs/research/investigacion_eb_shiitake_2026-12-05.md
  - ../../docs/research/auditoria_shiitake_parametros_2026-12-06.md
---

# Verificación de parámetros de shiitake (2026-12-06)

**Pregunta.** ¿Se sostienen, contra las fuentes primarias, las reglas que la KB y la app usan para el C:N de shiitake, la composición del roble, los umbrales de BE de los indicadores, el reparto entre oleadas, el mínimo de calcio y la temperatura del agua de inmersión?

**Posición del proyecto antes de esta revisión.** Roble C 53,8 % / N 0,48 % / C:N 109,8 (El Sebaaly 2024, adoptado el 2026-12-05). C:N de mezcla para shiitake 35–70, ideal 50 (valor heredado de la app, sin fuente en la KB); la auditoría del 2026-12-06 propuso bajarlo a ideal 40 (25–60). BE 45–85 % en la ficha de especie y 40/55/75 en los indicadores. Modelo de oleadas r = 0,57. Calcio «mínimo funcional ≥ 0,6 %». Inmersión en agua a 7–15 °C.

Autorización: el propietario pidió el 2026-12-06 corregir la KB según esta verificación.

## 1. Composición del roble de El Sebaaly 2024: valor no confiable

| Dato | Lo que dice el artículo | Lectura |
|---|---|---|
| C 53,80 % | Calculado como materia orgánica / 1,72 (ec. 5); la materia orgánica sale de la ceniza a 600 °C. No usa analizador CHNS | El factor 1,72 (Van Bemmelen) es de materia orgánica de suelo. Los análisis directos de roble dan 48,95 % de media (46–50,6, n = 9; Forest Research 1993). El C está sobrestimado unos 5 puntos |
| N 0,48 % | Proteína cruda por micro-Kjeldahl (N × 6,25 = 3,04 %) | El método es válido, pero la muestra tenía **7,45 % de ceniza**. La madera limpia suele quedar por debajo de 1 % de ceniza; un valor así apunta a corteza o tierra, que también suben el N |
| C:N 109,8 | Reportado | 53,80 / 0,48 = 112,1. Sassine 2024 (mismo grupo, misma muestra) reporta N 0,49 %, con el que 53,80 / 0,49 = 109,8: es redondeo del N entre los dos artículos (corregido el 2026-12-09, DOC-0164) |

Rango general de N en madera: 0,1–0,5 % (fichas de combustibles de madera). **Efecto en la receta 79/20/1 (roble/salvado/carbonato):** con N de roble 0,48 % el C:N de la mezcla es ≈ 51; con 0,2 % es ≈ 66. Ninguna meta de C:N de mezcla para shiitake es operable hasta medir C y N de la madera o del pellet que use la finca (nueva pregunta SH18). El piloto usa pellets cuyo C:N 276 también es estimado (hipótesis de mezcla, confianza baja).

Tier: Tier 1 (artículo revisado por pares), pero n = 1 lote de aserrín libanés y método de C inadecuado → confianza baja para el C y media-baja para el N.

## 2. C:N de mezcla para shiitake: el ideal 40 no tiene respaldo

| Fuente | Sustrato | C/N y N de la mezcla | BE |
|---|---|---|---|
| Xu 2020 (3 oleadas) | Control: aserrín 80 + salvado 18 + yeso 1 + cal 0,5 + azúcar 0,5 | C/N 42,3; N 0,85 % | 54,8 % |
| Xu 2020 | T4 / T6 (con tusa y rastrojo) | C/N 46,8 / 45,8; N 0,92 % | 61,2 / 63,6 % |
| Xu 2020 | T1 (más rastrojo) | C/N 37,7; N 1,12 % | 50,5 % (la más baja) |
| Desisa 2023 | Bagazo 80 + gallinaza 20 | C:N 21; N 2,04 % | 86,8 % (5 oleadas) |
| Desisa 2023 | Bagazo 80 + hoja de caña 20 | C:N 64; N 0,73 % | 24,3 % |

Los autores de Xu concluyen que el C/N bajo perjudicó el rendimiento; no dicen cómo obtuvieron C y N del sustrato (Tier 1, método no declarado). Desisa es otro sistema (bagazo + estiércol, C por análisis proximal, N Kjeldahl) y no se transfiere a aserrín + salvado. El «≈ 40» de la KB (`02_substrates/substrate_library.md`) es el C/N objetivo con que Cenicafé 2005 (paper_006) formuló subproductos de café (borra, pulpa, aserrín de tallo) en zona cafetera: un objetivo de diseño en otro sustrato y otro clima, no un óptimo medido. Chen («C/N ≈ 25 a la inoculación») e «informe externo 20–40:1» siguen sin fuente primaria verificada.

**Conclusión.** En aserrín + salvado, el único conjunto con C/N y BE por fórmula pone el mejor resultado en C/N ≈ 46 con N ≈ 0,9 % y empeora por debajo de 40. El ideal 50 de la app está más cerca de esos datos que el 40 propuesto, que viene de formulaciones con café; no se adopta 40 para aserrín + salvado. La ventana de N 0,6–1,2 % (ideal 0,9) coincide con Xu. Con el catálogo actual esa ventana de N equivale a C:N ≈ 43–86, así que el tramo 35–43 del rango de C:N no se alcanza sin superar el N máximo: N y C:N no son metas independientes. Confianza baja (un estudio con método de C/N no declarado).

## 3. BE: cifras correctas; el techo no es la meta del piloto

Los valores de El Sebaaly (59,7 / 65,0 / 74,1 %, 2 oleadas) coinciden con el artículo, pero su base es incierta: cada BE es el total dividido por 1.000 g y las bolsas eran de 1 kg de sustrato humedecido (DOC-0164). Gao 2020: control roble 80 + salvado 18 = 48,7 %, **una sola oleada**. El 85 % de la ficha depende de Zhou 2025 (5 oleadas, bolsas de 2,5 kg, 100 °C 24 h). El piloto de Tenjo usa bolsas de 2,0 kg, pellets y cepa no caracterizada.

Los umbrales del indicador (40 / 55 / 75, `production_schedule.md`) **son coherentes** con la literatura y no se cambian: 40 queda por debajo del piso típico (45), 55 es el centro del rango típico 45–65 % y 75 es el inicio de «buena ejecución» (≥ 4 oleadas). Son una escala distinta de la del Formulador (45–85 = línea base–techo); la KB no explicaba la relación y ahora lo hace.

## 4. Reparto entre oleadas: r = 0,57 no vale para roble

El r = 0,57 (`flush-model.js`) es el promedio de los seis tratamientos de El Sebaaly (oleada 1 = 63 % del total de 2). Por tratamiento (g/bolsa, tabla 3):

| Tratamiento | Oleada 1 | Oleada 2 | Oleada 1 / total |
|---|---|---|---|
| Roble 80 + salvado 20 | 275,0 | 322,0 | **46 %** (la 2.ª fue mayor) |
| Eucalipto 80 + salvado 20 | 428,6 | 221,4 | 66 % |
| Arce 80 + salvado 20 | 320,4 | 130,6 | 71 % |
| Eucalipto 40 + roble 40 + salvado 20 | 389,9 | 351,5 | 53 % |
| Arce 40 + roble 40 + salvado 20 | 362,0 | 162,6 (la tabla 4 imprime 164,2; 162,6 cuadra con el total de la tabla 3) | 69 % |
| Eucalipto 40 + arce 40 + salvado 20 | 461,1 | 113,9 | 80 % |

La «coincidencia» citada en el código (0,72 predicho frente a 0,71 observado entre 2 y 5 oleadas) compara eucalipto de El Sebaaly (65 %) con roble de Zhou (92,4 %); roble contra roble da 59,7 / 92,4 = 0,65. El parámetro queda como hipótesis de confianza baja. No sirve para fijar umbrales por oleada. La regla de 1.ª cosecha de la KB («40–50 % del total en shiitake») cae dentro del rango observado (46–80 %), pero el rango es amplio.

## 5. Calcio «mínimo funcional ≥ 0,6 %»: mal citado

`metadata/substrates.yaml` registra la cifra de Cenicafé 2005 (paper_006) como `minimum_percent_reported: 0.6`: la dosis más baja reportada, no un mínimo demostrado. `supplementation.md` la había convertido en «mínimo funcional», y la app advertía con ese texto. Se corrige la redacción; la advertencia de la app por debajo de 0,6 % se mantiene como recordatorio, rotulada como dosis de referencia. Sin cambio de valores.

## 6. Agua de inmersión 7–15 °C: respaldada

La auditoría del 2026-12-06 cita 12 °C (Royse), 15 °C (Kim 2009) y 7–10 °C con hielo en verano (HB2, capítulo de Tailandia, p. 114); El Sebaaly 2024 remojó 24 h en agua con hielo. El rango 7–15 °C tiene fuente y se mantiene. (Una lectura previa de esta revisión dijo lo contrario por no haber visto la cita de Tailandia: queda corregida aquí.)

## 7. Fuera de shiitake: BE de *P. ostreatus* en paja

`pleurotus_ostreatus.md` lista «paja de trigo 80–130 %» sin cita, y la app la usa como rango del Formulador (`species-targets.js`). Estudios con paja de trigo leídos en resumen: 66–73 % (paja con 10–30 % de sustrato agotado; Horticulturae 2021, 7(10):396), 41–66 % (paja y sustrato agotado con salvado; Mycology 2016, 7(2):53) y 15–26 % (paja de distinta edad; De Mastro et al. 2023, Horticulturae 9:439). Ninguno llega a 80 %. Los indicadores ya usan 40 / 60 / 80 para paja. Se marca el 80–130 como sin fuente en la KB; el cambio del valor en la app queda pendiente de decisión (afecta predicciones del Formulador y la regresión del Perito).

## 8. Hallazgos en la app relacionados (no son KB)

- Los campos nuevos de proceso del lote (pH medido, densidad, esterilización) y de inmersión de la cosecha se guardan y se sincronizan, pero `lot-record.js` no los proyecta a `setas.lot-record.v1`.
- La trazabilidad por bolsa ya registra pH por tanda y presión y minutos por carga (`tanda.ph`, `carga.presion`, `carga.mantenimientoMin`): la misma medida tiene dos fuentes con nombres distintos. Al proyectar, conservar ambas con su procedencia.
- La inmersión solo se captura en el formulario de cosecha de la bitácora, no en la cosecha rápida móvil.
- El semáforo compara la BE acumulada con umbrales de ciclo completo sin considerar cuántas oleadas lleva el lote.

## Recomendación

1. Medir C (CHNS o combustión) y N (Kjeldahl o CHNS) del pellet del piloto y de cualquier aserrín candidato antes de fijar un C:N de mezcla (SH18).
2. Registrar masa por oleada en el piloto para estimar el reparto propio (SH19).
3. Mantener C:N 35–70 / ideal 50 y N 0,6–1,2 % como referencia de baja confianza; no adoptar ideal 40. (Ampliado el 2026-12-09, DOC-0165: Yu 2022 midió C/N 67,21 con 80 % de BE y Chen 2022 ≈ 65 % en una cosecha con N 0,5–0,8 %; el C:N depende del método de C, así que el rango no es un óptimo.)

## Fuentes

- El Sebaaly et al. 2024: https://pmc.ncbi.nlm.nih.gov/articles/PMC11575786/
- Xu et al. 2020: https://pubs.rsc.org/en/content/articlehtml/2020/ra/c9ra10405d
- Gao et al. 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7000765/
- Desisa et al. 2023: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10456065/
- Forest Research 1993, Technical Paper 4: https://cdn.forestresearch.gov.uk/1993/09/fctp004.pdf
- Contenido de N de la madera (ficha de combustibles de madera, HNEE): https://www.hnee.de/_obj/CD8F42A0-B396-40E7-9F36-FF60A55DEFF7/outline/5%20Eures_WoodPropertiesPDF.pdf
- Ceniza de madera sin tratar < 1 %: Tejada et al. 2019, Energy & Fuels (ver resumen)
- P. ostreatus: https://www.mdpi.com/2311-7524/7/10/396 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC6059135 ; https://www.mdpi.com/2311-7524/9/4/439
