---
title: "Verificación por clúster de la guía técnica de fructificación de Lentinula edodes (2026-12-14)"
document_id: DOC-0169
category: research
load_priority: selective
last_reviewed: 2026-12-14
confidence: low
status: active
primary_sources:
  - "Li et al. 2017, Front. Microbiol., doi 10.3389/fmicb.2017.00237 (resumen completo, PMC5314409)"
  - "Kim et al. 2024, Mycobiology 52(6):439–445, doi 10.1080/12298093.2024.2430052 (texto completo, PMC11749003)"
  - "Cornell Small Farms, guía de siete etapas de cultivo (texto)"
  - "DOC-0166, DOC-0167, DOC-0168 (verificaciones internas)"
  - "lentinula_edodes.md, incubation.md, contamination.md (KB)"
related_documents:
  - verificacion_informe_shiitake_lentinula_2026-12-12.md
  - investigacion_preguntas_abiertas_2026-12-14.md
  - verificacion_material_notebooklm_incubacion_doramiento_2026-12-14.md
  - ../01_species/lentinula_edodes.md
  - ../02_substrates/contamination.md
---

# Verificación por clúster de la guía técnica de fructificación (2026-12-14)

**Pregunta.** ¿Qué afirmaciones de la «Guía Técnica Superior sobre Técnicas Avanzadas de Fructificación» de *Lentinula edodes* se pueden incorporar a la KB, cuáles ya están, y cuáles contradicen fichas o verificaciones previas?

**Insumo.** Texto de guía entregado por el propietario el 2026-12-14. No tiene citas por afirmación. Tier de origen: **no verificado**. Las figuras y tablas citan «[SOURCE_IMAGE_n]», sin imagen disponible.

**Método.** Extracción por clúster temático (A–F). Cada cifra se contrasta con la KB y con las fuentes ya leídas (Li 2017; Kim 2024; Cornell; DOC-0166 a DOC-0168). Lo que no tiene fuente identificable queda «no verificado» y no entra a canon.

## Resultado global

De unas 60 afirmaciones numéricas o procedimentales, solo unas 15 son verificables hoy. La mayoría es repetición de material ya verificado en DOC-0166 y DOC-0168. Hay **cuatro contradicciones con la KB** y **dos errores de microbiología**.

## A. Fundamentos biológicos y genética (§1)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Colonización en oscuridad ~30 d; browning 30–90 d con luz | **Parcial** | KB: maduración 50–60 d hasta señales (Chang & Miles, corroborado). Los 30 d de colonización no están en la KB. |
| Browning forma melanina en capas hifales superficiales | **No verificado** | Coherente con la literatura general; sin cita específica. |
| SOD sube durante el agotamiento de glucosa y nitrógeno; fosfoproteínas mediadas por luz azul | **No verificado** | Sin fuente. No se incorpora. |
| 297 marcadores, 89 cultivares, FST 0,247, Shannon 0,734, 873 alelos, 2.939 por locus | **Verificado** | Li et al. 2017, resumen completo. La guía dice «cultivares comerciales»; el artículo dice cultivares de China. Corregir el término al citar. |
| 43 marcadores; 38 nuevos; 12,07–31,32 % por marcador; 21 pleiotrópicos; 5 estables en dos años; 97 genes; 24 y 13 genes | **Verificado**, salvo «38 nuevos» | Li 2017 (resumen completo), DOC-0166. «38 nuevos» no aparece en el resumen; no verificado. |
| Efectos alloplásmicos y nucleocitoplasmáticos regulan la velocidad de pardeamiento | **No verificado** | Sin fuente. |
| Rutas KEGG de Fe²⁺, K⁺, Mn²⁺ (almidón, tirosina, piruvato, glucólisis) | **No verificado** | Mismo análisis que el informe de DOC-0166; sin fuente primaria. |

## B. Inducción física (§2.1 a 2.2)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Inmersión en agua fría de **1 a 2 días continuos** | **Contradice la KB** | KB: 12–24 h en sistemas tradicionales (book_007); 2–4 h a 12 °C (Cenicafé). Revisar fuentes antes de tomar otro rango. |
| Después de la inducción, 17–19 °C | **Parcial** | KB: fructificación 12–18 °C, setpoint 15 °C. 17–18 °C dentro del rango; 18–19 °C fuera (DOC-0166, corregido). |
| Agua sin cloro: reposo de 24 h o ácido ascórbico | **No verificado** | Práctica general; sin fuente en la KB. |
| Sustrato saturado «~50 % o más» | **No verificado** | DOC-0166: saturación de aserrín de encino 50–60 % (UNAM, sin verificar). |
| Golpeo del bloque (beating) con herramienta o sandalia | **No verificado** | Sin fuente. |
| Estímulo eléctrico acelera primordios | **No verificado; no adoptar** | Sin fuente; no hay evidencia en la KB. |
| Muescas en troncos: 1–1,5 cm × 2–2,5 cm; 20–30 cm y 5–6 cm entre hileras | **No verificado; no aplica** | Mismo dato que DOC-0166 (troncos no usados en Tenjo). |

## C. Fotobiología (§2.3)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Ciclo global de 120–150 d | **Consistente** | KB: 90–150 d (tier B); Kim 2024 da 120–150 d como ciclo habitual. |
| Luz azul «acorta sustancialmente» el ciclo frente a blanco o penumbra | **Exagerado** | Kim 2024: a igual duración (100 d) el azul supera al blanco; el acortamiento se infiere del diseño. Ver DOC-0168 y `lentinula_edodes.md`. |
| L808: 555 ± 60 g; Sanbackhyang: 1.090 ± 106 g por 3 kg | **Verificado** | Kim 2024, texto completo. Las cifras son de luz azul; la comparación con blanco de igual duración depende de la cepa. |
| Ergotioneína ~2,8 mg/g (L808) frente a ~1,2 mg/g (Sanbackhyang), «superando de forma significativa» | **Parcial** | Valores verificados (Kim 2024). La significancia no se confirmó en los fragmentos. |
| Fotoperiodo «óptimo» de 12 h luz / 12 h oscuridad en fructificación | **No verificado; término prohibido** | La KB no tiene fotoperiodo corroborado. «Óptimo» requiere medición. |

## D. Microclima de fructificación (§3.1)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| CO₂ alto inhibe primordios y expansión del sombrero; estípite alargado | **Consistente (cualitativo)** | KB: CO₂ ≤1.200 ppm como decisión de ingeniería (confianza B). Sin cifras. |
| HR 90 % en primordios; bajar 5–10 % hasta 80–85 % | **Consistente** | KB: HR 80–92 %, setpoint 85 %; 88–90 % al inicio del pinning. |
| No aspersionar sombreros; mancha bacteriana | **No verificado** | Sin fuente en la KB. |
| Suspender riego 6–12 h antes de cosechar | **No verificado** | Mismo dato que DOC-0166 (sin fuente). |

## E. Sustrato y nutrición (§3.2)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| pH: eucalipto ~4,2; encino ~5,4; arce ~6,6 | **No verificado** | DOC-0166, sin fuente. |
| Caragana 20 % activa precursores de sabor «Somatic/Umami» y aumenta el rendimiento | **Rechazado** | Sin fuente. Lenguaje de mercado, no de medición. |
| EUC-OS-WB (4-4-2): 74,1 ± 3,7 % EB (741,4 g/bolsa) | **Base indeterminada** | DOC-0164 y DOC-0166: la base de la BE no está declarada (SH08). |
| ChS + salvado: 118,86 % (cepa M3790); bagazo + salvado: 98,42–99,84 % | **No verificado** | Sin fuente identificable (DOC-0166). |
| Melaza 60 g/kg incrementa la EB acumulada | **No verificado** | Sin fuente. |

## F. Oleadas, cosecha y contaminantes (§4)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Cosecha cuando el velo se rompe y el borde se separa con leve curvatura | **Consistente** | Cornell: madurez comercial con borde aún ligeramente curvado (DOC-0167, CQ04). |
| 2–3 meses; 3–5 oleadas; 100–150 g por bolsa | **No verificado** | Sin fuente (DOC-0166). |
| Reposo de 7–14 d entre oleadas | **No verificado** | Sin fuente. |
| Hua-gu («flor») por variaciones de humedad y temperatura | **No verificado** | Sin fuente. |
| *Penicillium raciborskii* lisa hifas; lacasas como defensa | **No encontrado** | DOC-0167: no hay estudio identificado. |
| Mucor, Aspergillus: descripciones morfológicas | **No verificado** | Sin fuente en la KB. |
| *Neurospora*: esporas anaranjadas o rojas; fallas de esterilización | **Coincide** | `02_substrates/contamination.md`, *N. crassa*. |
| Bacterias por etapa (Klebsiella 3 muestras, Enterobacter 3 muestras, etc.) | **No verificado** | Cifras de una figura («Gráfica 6») del estudio colombiano no localizado (DOC-0167). |
| Klebsiella y Enterobacter son **gramnegativas y esporuladas** | **Error** | Klebsiella y Enterobacter son gramnegativas y no esporulan; *Bacillus* sí esporula. Corregir si se cita. |

## Contradicciones con la KB

1. Inmersión de 1–2 días frente a 12–24 h (book_007) y 2–4 h a 12 °C (Cenicafé).
2. Fotoperiodo y luz de fructificación sin fuente, frente a `incubation.md` («luz baja»).
3. Ciclo implícito de 3–4 meses en bloques (guía) frente a 90–150 d (KB, tier B).
4. Ergotioneína «significativa» frente a valores sin prueba estadística en los fragmentos.

## Consecuencias

1. **Sin cambios canónicos.** Las fichas de especie, sustrato y equipo no se modifican con esta guía: la mayoría de lo verificable ya está en la KB.
2. **Pendientes para piloto (no adoptar sin medición):** inmersión de 1–2 días; golpeo; estímulo eléctrico; fotoperiodo 12/12; suspensión de riego 6–12 h; recuento bacteriano por etapa.
3. **Lenguaje a no trasladar:** «óptimo», «ideal», «máxima eficiencia», «acorta sustancialmente».
4. **Verificación pendiente:** Kim 2024 significancia de ergotioneína; «38 nuevos marcadores» de Li 2017 (texto completo).
