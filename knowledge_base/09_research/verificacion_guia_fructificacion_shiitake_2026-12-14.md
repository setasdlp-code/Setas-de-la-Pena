---
title: "Verificación por clúster de la guía técnica de fructificación de Lentinula edodes (2026-12-14)"
document_id: DOC-0169
category: research
load_priority: selective
last_reviewed: 2026-12-25
confidence: low
status: active
primary_sources:
  - "Li et al. 2017, Front. Microbiol., doi 10.3389/fmicb.2017.00237 (texto completo, PMC5314409)"
  - "Kim et al. 2024, Mycobiology 52(6):439–445, doi 10.1080/12298093.2024.2430052 (texto completo, PMC11749003)"
  - "Cornell Small Farms, guía de siete etapas de cultivo (texto)"
  - "El Sebaaly et al. 2024, PLOS ONE, doi 10.1371/journal.pone.0309787"
  - "Roggero Luque et al. 2022, Bonplandia, doi 10.30972/bon.3125933"
  - "Rossi et al. 2003, Braz. J. Microbiol., doi 10.1590/S1517-83822003000100014"
  - "Xu et al. 2025, Front. Nutr., doi 10.3389/fnut.2025.1538039"
  - "DOC-0166, DOC-0167, DOC-0168 (verificaciones internas)"
  - "lentinula_edodes.md, incubation.md, contamination.md (KB)"
related_documents:
  - clases_termicas_induccion_shiitake_2026-12-25.md
  - verificacion_informe_shiitake_lentinula_2026-12-12.md
  - investigacion_preguntas_abiertas_2026-12-14.md
  - verificacion_material_notebooklm_incubacion_doramiento_2026-12-14.md
  - ../01_species/lentinula_edodes.md
  - ../02_substrates/contamination.md
  - ../06_operations/remojo_shiitake_sop_piloto_v1.md
  - active_research_knowledge.md
  - auditoria_formulas_alta_eb_cuaderno_2026-12-15.md
  - ensayo_salvado_arroz_15_vs_25_protocolo_2026-12-19.md
---

# Verificación por clúster de la guía técnica de fructificación (2026-12-14)

**Pregunta.** ¿Qué afirmaciones de la «Guía Técnica Superior sobre Técnicas Avanzadas de Fructificación» de *Lentinula edodes* se pueden incorporar a la KB, cuáles ya están, y cuáles contradicen fichas o verificaciones previas?

**Insumo.** Texto de guía entregado por el propietario el 2026-12-14. No tiene citas por afirmación. Tier de origen: **no verificado**. Las figuras y tablas citan «[SOURCE_IMAGE_n]», sin imagen disponible.

**Método.** Extracción por clúster temático (A–F). Cada cifra se contrasta con la KB y con las fuentes ya leídas (Li 2017; Kim 2024; Cornell; DOC-0166 a DOC-0168). Lo que no tiene fuente identificable queda «no verificado» y no entra a canon.

## Resultado global

La revisión inicial contrastó unas 60 afirmaciones. El 2026-12-22 se añadieron fuentes identificables sobre luz azul, formulaciones, períodos entre oleadas, cultivo en troncos y estímulos experimentales. La confianza se asigna por hallazgo. La aplicación a Tenjo sigue pendiente de medición.

## A. Fundamentos biológicos y genética (§1)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Colonización en oscuridad ~30 d; browning 30–90 d con luz | **Parcial** | KB: maduración 50–60 d hasta señales (Chang & Miles, corroborado). Los 30 d de colonización no están en la KB. |
| El pardeamiento forma una película superficial pigmentada | **Respaldado** | El estudio de fosfoproteómica relaciona la señal luminosa con melanogénesis y cambios de pared celular. La película y las protuberancias varían con la cepa y el sistema. [Song et al., estudio experimental](https://doi.org/10.7717/peerj.9859) |
| Respuesta antioxidante y fosfoproteínas inducidas por la luz | **Parcial** | La fosfoproteómica halló proteínas candidatas al comparar luz azul y roja. El aumento de SOD atribuido al agotamiento de glucosa y nitrógeno requiere su propia fuente. [Estudio experimental](https://doi.org/10.7717/peerj.9859) |
| 297 marcadores, 89 cultivares, FST 0,247, Shannon 0,734, 873 alelos, 2.939 por locus | **Verificado** | Li et al. 2017, resumen completo. La guía dice «cultivares comerciales»; el artículo dice cultivares de China. Corregir el término al citar. |
| 43 marcadores; 38 nuevos; 12,07–31,32 % por marcador; 21 asociados a varios rasgos; 5 replicados en dos años; 97 genes | **Verificado** | El texto completo distingue cinco asociaciones ya descritas y otras cinco replicadas en dos años. Los diez marcadores se relacionaron con 24 genes. Trece de esos genes tuvieron un cambio de expresión superior al doble entre micelio y primordio. [Li et al., resultados y discusión](https://doi.org/10.3389/fmicb.2017.00237) |
| Efectos alloplásmicos y nucleocitoplasmáticos regulan la velocidad de pardeamiento | **No verificado** | Sin fuente. |
| Rutas KEGG de Fe²⁺, K⁺, Mn²⁺ (almidón, tirosina, piruvato, glucólisis) | **No verificado** | Mismo análisis que el informe de DOC-0166; sin fuente primaria. |

## B. Inducción física (§2.1 a 2.2)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Inmersión en agua fría de **1 a 2 días continuos** | **Contradice la KB** | KB: 12–24 h en sistemas tradicionales (book_007); 2–4 h a 12 °C (Cenicafé). Revisar fuentes antes de tomar otro rango. |
| Después de la inducción, 17–19 °C | **Parcial** | KB: fructificación 12–18 °C para la referencia de cepa media. El extremo de 19 °C queda fuera de ese intervalo. El Sebaaly fructificó una cepa a 16 °C tras un remojo en agua con hielo de 24 h. [Condiciones del ensayo](https://doi.org/10.1371/journal.pone.0309787) |
| Agua de remojo y tratamiento del cloro | **Aplicar el SOP piloto vigente** | DOC-0161 gobierna calidad del agua, preparación del tanque y trazabilidad. El original propone 24 h de reposo en recipiente abierto o ácido ascórbico, ambos sin validación local. |
| «~50 % o más» de agua | **Base ambigua** | Distinguir humedad inicial en base húmeda de capacidad de retención y de masa ganada al remojar. Kim ajustó la humedad inicial a 55–60 % en una mezcla concreta de aserrín y salvado. [Kim et al., §2.2](https://doi.org/10.1080/12298093.2024.2430052) |
| Golpeo del bloque (beating) con herramienta o sandalia | **No verificado** | Sin fuente. |
| Estímulo eléctrico | **Tier 1 en un sistema experimental, transferencia baja** | El ensayo de shiitake usó troncos naturales y equipos de pulsos de alta tensión. La explicación electroquímica de la guía queda sin validar. Investigación especializada. [Takaki et al.](https://doi.org/10.3390/microorganisms2010058) |
| Perforación en troncos | **Tier 2, extensión. Sistema distinto al de Tenjo** | Los orificios sirven para introducir el inóculo y se ajustan al formato del spawn. Extensión documenta inmersión de unas 24 h para troncos colonizados, con varias semanas de recuperación. [Virginia Cooperative Extension, etapas 4–5](https://www.pubs.ext.vt.edu/ANR/ANR-102/ANR-102.html) · [Cornell Small Farms](https://smallfarms.cornell.edu/projects/mushrooms/bmp-shiitake/) |

## C. Fotobiología (§2.3)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Ciclo global de 120–150 d | **Consistente** | KB: 90–150 d (tier B); Kim 2024 da 120–150 d como ciclo habitual. |
| Luz azul «acorta sustancialmente» el ciclo frente a blanco o penumbra | **Exagerado** | Kim 2024: a igual duración (100 d) el azul supera al blanco; el acortamiento se infiere del diseño. Ver DOC-0168 y `lentinula_edodes.md`. |
| Más cosecha bajo luz azul | **Tier 1, estudio único** | En 3 kg de medio, azul y blanco a igual flujo de fotones y duración dieron 555 ± 60 frente a 360 ± 69 g en L808 y 1.090 ± 106 frente a 611 ± 100 g en Sanbackhyang. Blanco con 20 d adicionales dio 482 ± 20 y 727 ± 84 g, respectivamente. En L808 el azul y el blanco prolongado compartieron grupo estadístico. Valores ± DE, n ≥ 8. [Kim et al., tabla 2](https://doi.org/10.1080/12298093.2024.2430052) |
| Ergotioneína bajo luz azul | **Tier 1, descriptivo por cultivar** | Aproximadamente 2,8 mg/g de material seco en L808 y 1,2 mg/g en Sanbackhyang. La figura muestra grupos estadísticos por cultivar. Los ensayos ABTS y DPPH miden actividad antioxidante de laboratorio. La aplicabilidad a la cepa y al producto de Tenjo es desconocida. [Kim et al., §2.3 y figs. 1–2](https://doi.org/10.1080/12298093.2024.2430052) |
| Fotoperiodo «óptimo» de 12 h luz / 12 h oscuridad en fructificación | **No verificado; término prohibido** | La KB no tiene fotoperiodo corroborado. «Óptimo» requiere medición. |

## D. Microclima de fructificación (§3.1)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| CO₂ alto inhibe primordios y expansión del sombrero; estípite alargado | **Hipótesis de diagnóstico** | Los pies largos y sombreros pequeños justifican revisar CO₂, luz, temperatura y distribución del aire. La ficha registra 1.000 ppm como referencia provisional de ingeniería del piloto (SH09), con un resultado biológico por validar. |
| HR 90 % en primordios; bajar 5–10 % hasta 80–85 % | **Solapamiento de rangos** | La ficha registra 80–92 % HR. El cambio por etapas de la guía requiere comprobar la respuesta de los primordios y el secado superficial en local. |
| Agua libre sobre sombreros y manchado | **Oportunidad de medición** | Registrar condensación, tiempo de secado, posición y lesiones junto con HR y ventilación. Hay evidencia experimental de pardeamiento inducido por Pseudomonas tolaasii y de deterioro asociado con distintas bacterias durante almacenamiento. [Pardeamiento experimental](https://doi.org/10.3389/ffunb.2026.1737784) · [Bacterias de shiitake almacenado](https://doi.org/10.3390/agronomy10060898) |
| Suspender riego 6–12 h antes de cosechar | **No verificado** | Mismo dato que DOC-0166 (sin fuente). |

## E. Sustrato y nutrición (§3.2)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| pH: eucalipto ~4,2; encino ~5,4; arce ~6,6 | **Verificado para las muestras estudiadas** | Son mediciones de lotes de aserrín en Líbano. Para comparar materiales en Tenjo, registrar pH inicial por lote y método de medición. [El Sebaaly et al., propiedades de los sustratos](https://doi.org/10.1371/journal.pone.0309787) |
| Caragana al 20 % y sabor | **Tier 1, rendimiento inferior al control** | En Qihe#1, el tratamiento elevó aminoácidos asociados a sabor dulce. El glutamato bajó y la EB fue 48,9 % frente a 62,2 % con encino. Un cambio químico requiere cata para establecer su efecto sensorial. [Xu et al., resultados agronómicos y perfil de aminoácidos](https://doi.org/10.3389/fnut.2025.1538039) |
| Eucalipto + encino + salvado de trigo (40:40:20) | **Tier 1, masa cosechada verificable; denominador de EB incierto** | 741,4 g/bolsa en dos oleadas frente a 597,0 g con encino y salvado. Los 74,1 % y 59,7 % informados coinciden con dividir por los 1.000 g de sustrato por bolsa. Véase DOC-0164 y la revisión de C:N/EB del 2026-12-06 antes de comparar con EB en base seca. [El Sebaaly et al., métodos y tabla 3](https://doi.org/10.1371/journal.pone.0309787) |
| Chips de sauce + salvado de trigo y bagazo + salvado de arroz | **Verificado, Tier 2 de transferencia local** | Sauce: EB 118,86 % con M3790 y 54,72 % con B05, con 1–4 oleadas hasta 124 días. El trabajo ajustó mezclas a 0,8 % de N total. Bagazo: EB 98,42 % y 99,84 % cerca del día 230 con 25 % y 30 % de salvado de arroz sobre bagazo seco. Con 15 % se destacó la producción comercializable. [Roggero Luque et al.](https://doi.org/10.30972/bon.3125933) · [Rossi et al.](https://doi.org/10.1590/S1517-83822003000100014) |
| Melaza, 60 g secos/kg de bagazo + salvado secos | **Verificado, Tier 2 de transferencia local** | Rossi et al. reportan aumentos relativos de EB en el primer y segundo acumulado: 90,3 % y 23,6 %, respectivamente. El ensayo local de 15 % frente a 25 % de salvado ya define su propia referencia. Cualquier contraste de melaza necesita control con la misma dosis de salvado. [Rossi et al., resumen y diseño](https://doi.org/10.1590/S1517-83822003000100014) |

## F. Oleadas, cosecha y contaminantes (§4)

| Afirmación | Veredicto | Evidencia / comentario |
|---|---|---|
| Cosecha cuando el velo se rompe y el borde se separa con leve curvatura | **Consistente** | Cornell: madurez comercial con borde aún ligeramente curvado (DOC-0167, CQ04). |
| Bolsas: 2–3 meses, 3–5 oleadas y 100–150 g por bolsa | **Sin respaldo como referencia general** | El número de oleadas y el peso dependen de cepa, receta, bolsa y horizonte. Reportar masa seca inicial, kilos vendibles por oleada y duración comparable. [Ensayo en Patagonia](https://doi.org/10.30972/bon.3125933) · [Ensayo con aserrines](https://doi.org/10.1371/journal.pone.0309787) |
| Reposo entre oleadas | **Tier 1, ejemplos de protocolos distintos** | El Sebaaly empleó dos semanas entre oleadas. Kim usó tres semanas y 30 h de rehidratación para las oleadas posteriores. Aplicabilidad local pendiente de caracterizar por edad, masa y productividad del bloque. [El Sebaaly et al., métodos](https://doi.org/10.1371/journal.pone.0309787) · [Kim et al., §2.2](https://doi.org/10.1080/12298093.2024.2430052) |
| Hua-gu o shiitake flor | **Hipótesis comercial** | El interés local depende de una especificación del comprador y del valor del grado vendible. Si se estudia, documentar grietas, proporción que cumple el grado, descartes y calidad. |
| *Penicillium raciborskii* lisa hifas; lacasas como defensa | **No encontrado** | DOC-0167: no hay estudio identificado. |
| Mucor, Aspergillus: descripciones morfológicas | **No verificado** | Sin fuente en la KB. |
| *Neurospora*: esporas anaranjadas o rojas; fallas de esterilización | **Coincide** | `02_substrates/contamination.md`, *N. crassa*. |
| Bacterias por etapa (Klebsiella 3 muestras, Enterobacter 3 muestras, etc.) | **No verificado** | Cifras de una figura («Gráfica 6») del estudio colombiano no localizado (DOC-0167). |
| Klebsiella y Enterobacter son **gramnegativas y esporuladas** | **Error** | Klebsiella y Enterobacter son gramnegativas y no esporulan; *Bacillus* sí esporula. Corregir si se cita. |

## Aplicación y prioridades de validación

La evidencia es consultiva. DOC-0161 rige la higiene del remojo y la [ficha de especie](../01_species/lentinula_edodes.md) remite a los parámetros del proyecto. Los tratamientos de literatura corresponden a sus cepas, formulaciones, tamaños de bloque y ventanas de cosecha. El fotoperiodo 12/12, la inmersión general de 24–48 h y la suspensión del riego 6–12 h antes de cosechar siguen sin respaldo como reglas universales.

| Prioridad | Tipo y pregunta | Comparación y criterio local |
|---|---|---|
| Alta, SH02/SH04/SH07 | Oportunidad de medición. ¿Cuánto explican la madurez y la hidratación? | Documentar colonización, firmeza, pardeamiento por caras, masa antes y después del escurrido y días a primordios y cosecha. En un ensayo posterior, contrastar por separado momento de inducción, presencia o duración de remojo y temperatura del agua. Registrar respuesta y kilos vendibles, con el mismo formato y lote de spawn. [Ensayo de inducción por formato](https://doi.org/10.3390/horticulturae11080915) |
| Alta, SH09 | Oportunidad de medición. ¿Dónde se acumulan condensación y defectos? | Relacionar HR, temperatura, CO₂, caudal y posición del estante con agua libre, tallo largo, sombrero pequeño, abortos y descartes. Registrar tiempo de secado de los sombreros antes del empaque. El color de una colonia y los recuentos sin denominador de la guía sirven únicamente como observaciones. Identificar la causa de pérdidas recurrentes con diagnóstico. |
| Media, SH16 | Hipótesis. ¿Responde la cepa de Tenjo a luz azul durante el pardeamiento? | Comparar azul y blanco con tiempo y flujo de fotones medidos a altura del bloque, fotoperiodo común, misma temperatura y misma formulación. En el estudio, 60 d a oscuras precedieron 40 d de LED a 450–460 nm y 4 µmol/m²/s. Registrar pardeamiento, días desde inoculación e inducción, y kilos vendibles y descartes por oleada. Si cada tratamiento ocupa una cámara, repetir intercambiando cámaras. |
| Media, SH17 | Hipótesis. ¿Qué residuos locales conservan calidad y reducen costo? | Usar como control la receta habitual. Para comparar maderas, mantener constante el salvado. Para bagazo y salvado de arroz, seguir el [protocolo de ensayo existente](ensayo_salvado_arroz_15_vs_25_protocolo_2026-12-19.md). Ensayar melaza después y de forma independiente. El sauce está respaldado por el estudio patagónico. Lenga y rosa mosqueta son referencias de ese contexto. Arce, cascarilla de girasol y otros residuos se evalúan según abastecimiento, trazabilidad y composición. |
| Posterior | Oportunidad de medición. ¿Cuándo deja de compensar otra oleada? | Pesar cada oleada y separar vendible y descarte. Comparar días de ocupación, masa perdida durante el descanso, respuesta a rehidratación, costo y kilos vendibles por m² y semana. Para fresco, registrar apertura del sombrero según especificación del comprador y tiempo hasta frío. [Investigación de calidad y poscosecha](calidad_poscosecha_economia_shiitake_2026-11-04.md) |
| Exploratoria | Hipótesis. ¿Aportan valor el estímulo mecánico o el remojo enriquecido? | Un ensayo comparativo localizado en la revisión posterior encontró que añadir tres golpes tras el remojo no aumentó significativamente la primera cosecha en troncos de eucalipto. Falta evidencia causal aplicable a bloques. [Shiomi et al., recogido en DOC-0179](clases_termicas_induccion_shiitake_2026-12-25.md) Si se estudia, comparar una manipulación reproducible que preserve el bloque con un control y medir daño, descarte y rendimiento. El extracto de salvado se evaluó en un estudio. La hidratación al vacío también tiene evidencia externa en bloques y conviene evaluarla por calibre además de peso. Ambos métodos requieren comparar costo, higiene y desempeño. [Hidratación al vacío en bloques](https://doi.org/10.1007/s00253-001-0870-y) La estimulación eléctrica corresponde a investigación especializada. [Remojo enriquecido](https://doi.org/10.14720/aas.2017.109.3.07) |

**Comparabilidad.** Definir el período y la métrica principal antes del ensayo. Repartir posiciones entre tratamientos, registrar bloques fallidos como cero en la cosecha por bloque asignado y confirmar el resultado en otro lote. Calcular EB como masa fresca cosechada dividida por masa seca inicial del sustrato, multiplicada por 100. El agua del cuerpo fructífero permite EB superiores a 100 %. Exigir el mismo denominador, horizonte y número de oleadas al interpretar comparaciones. Para seleccionar alternativas, añadir costo por kilo vendible y ocupación de sala.

**Genética y composición.** Los marcadores de Li et al. corresponden a una población de cultivares de China y sirven para mejoramiento. Para Tenjo, comparar primero cepas trazables por precocidad, calidad comercial y estabilidad. Las asociaciones de fosfoproteínas y rutas metabólicas son hipótesis mecanísticas. Fe, K y Mn requieren composición basal, una pregunta concreta y un control antes de justificar un ensayo. [Li et al., resultados y discusión](https://doi.org/10.3389/fmicb.2017.00237)

**Evidencia pendiente.** Las imágenes citadas por la guía y la gráfica bacteriana por etapas siguen sin estar disponibles. La explicación del golpeo y las identificaciones visuales quedan sin verificar. El registro histórico de la guía confunde bacterias gramnegativas con formadoras de endosporas. Los nombres de microorganismos observados o aislados no establecen por sí solos la causa del manchado.
