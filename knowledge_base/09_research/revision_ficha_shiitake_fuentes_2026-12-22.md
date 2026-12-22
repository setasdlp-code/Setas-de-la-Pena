---
title: "Shiitake — revisión de fuentes para la ficha de especie"
document_id: DOC-0174
category: research
authority: advisory_research
load_priority: on_request
last_reviewed: 2026-12-22
status: active
confidence: medium
primary_sources:
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC10013852/
  - https://doi.org/10.3390/jof10090628
  - https://doi.org/10.1590/1678-4324-2022210246
  - https://doi.org/10.3390/horticulturae11080915
  - https://doi.org/10.21704/rea.v18i2.1331
  - https://doi.org/10.3390/agriculture16131454
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC8622265/
  - https://pubmed.ncbi.nlm.nih.gov/35404185/
related_documents:
  - ../01_species/lentinula_edodes.md
  - literature_database.md
  - active_research_knowledge.md
  - unresolved_questions.md
  - genetica_sustratos_shiitake_2026-11-04/informe.md
  - calidad_poscosecha_economia_shiitake_2026-11-04.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
---

# Revisión de fuentes para la ficha de shiitake

**Pregunta.** ¿Qué conocimiento sobre *Lentinula edodes* puede incorporarse a la ficha y qué resultados necesitan validación en Tenjo? La revisión responde con evidencia bibliográfica. El punto de partida fue `main` en `79455bbf`, con DEC-019 para la cepa sin identificar, DEC-033 y DOC-0122 v2 para el piloto, y DEC-022 para el formato comercial.

**Método.** Se contrastó la ficha con la bibliografía que ya cita la KB y se hicieron tres revisiones independientes de alcance acotado. GPT‑6.3 Astra con razonamiento alto revisó cultivo y parámetros. GPT‑6.2 Sol con razonamiento medio revisó taxonomía e historia en una línea y poscosecha e inocuidad en otra. La matriz documenta el alcance de lectura de cada fuente. El Tier indica clase de fuente según CANON y la confianza corresponde a la afirmación acotada. La revisión no generó mediciones de campo.

## Identidad e historia

| Fuente y localizador | Lectura y confianza | Hallazgo e incorporación |
|---|---|---|
| [GBIF](https://www.gbif.org/species/2537743) · [Ficha taxonómica por API](https://api.gbif.org/v1/species/2537743) y [Sierra-Patev et al., resultados y discusión](https://pmc.ncbi.nlm.nih.gov/articles/PMC10013852/) | Catálogo taxonómico consultado y artículo Tier 1, texto completo. Alta para nomenclatura y observaciones del muestreo. Media para reconstrucción geográfica. | Nombre aceptado, sinónimos, Omphalotaceae, pudrición blanca, complejo asiático y vínculo del nombre con el árbol *shii*. Los autores infieren al menos dos eventos de domesticación. El muestreo silvestre fuera de China limita la inferencia geográfica. |
| [Estudio de Qingyuan, §1](https://doi.org/10.3390/su11184863) · [Zhu et al., §§2.1 y 2.3](https://doi.org/10.3390/su14020865) · [Smith, introducción](https://doi.org/10.1038/s41598-021-89146-y) | Artículos Tier 1, secciones consultadas del texto completo. Media para cronología histórica basada en bibliografía secundaria y tradición oral. | La atribución a Wu Sangong durante la dinastía Song del Sur se presenta como tradición de Qingyuan. Los estudios contemporáneos no establecen un año inaugural ni prueban prioridad mundial. |
| [Portal patrimonial Kunisaki–Usa](https://www.kunisaki-usa-giahs.com/en/about-area/) · [Mak](https://doi.org/10.1080/13527258.2023.2272255) · [Revisión China–Japón de la KB](intake/shiitake_japan_china_deep_research_2026-08-15.md) | Portal institucional y resumen de artículo Tier 1. Alta para la práctica regional documentada. | Troncos de roble *kunugi* y clasificaciones del shiitake seco en Ōita. La fecha de inicio local permanece abierta. La KB amplía la descripción de corte de troncos y etapas de cultivo. |

## Cultivo y transferencia a Tenjo

| Fuente y localizador | Lectura y confianza | Hallazgo e incorporación |
|---|---|---|
| [Guo et al., métodos y discusión](https://doi.org/10.3390/jof9020179) · [Yoo et al., §3.1, figura 1](https://doi.org/10.3390/jof10090628) | Tier 1, texto completo. Alta para las comparaciones estudiadas. | Guo compara micelio en agar a 25 y 37 °C y cita tipos térmicos como antecedentes. Yoo prueba cuerpos fructíferos en bloques, con ventanas distintas entre cultivares. La clasificación depende del estudio, la cepa local y su respuesta al choque siguen por caracterizar. |
| [Alberti et al., tablas 1 y 3](https://doi.org/10.1590/1678-4324-2022210246) · [Shen et al., métodos y resultados](https://pubmed.ncbi.nlm.nih.gov/18485700/) | Tier 1. Texto completo de Alberti y lectura del PDF de Shen documentada en [DOC-0141 S7–S8](genetica_sustratos_shiitake_2026-11-04/bibliografia.md). Alta en el sistema estudiado. | En Alberti, la edad modificó la EB de ICFC 510/03. Un ensayo separado a 70 días con ocho bolsas por grupo no detectó efecto productivo del pardeamiento inducido. En Shen, la humedad interactuó con el filtro. Registrar edad, madurez visual, humedad y filtro con su contexto. |
| [Gaitán-Hernández et al., resultados y tablas 3–4](https://pmc.ncbi.nlm.nih.gov/articles/PMC4166270/) · [Rocha et al., tabla 2 y discusión](https://doi.org/10.3390/horticulturae11080915) | Tier 1, textos completos. Alta para comparaciones factoriales, baja para copia de tratamientos. | Gaitán-Hernández observó interacción en EB y tasa de producción. La formulación del inóculo no cambió el tiempo de colonización en ese ensayo. Rocha comparó dos geometrías y masas de bloque con una cepa y cuatro oleadas. Distinguir EB y rendimiento sobre masa húmeda. La discusión advierte sobre compartir una lanza entre bloques contaminados. La transmisión y la eficacia de desinfectar la lanza quedaron fuera de las variables medidas. |
| [Holgado-Rojas et al., tablas 3–4](https://www.scielo.org.pe/pdf/ecol/v18n2/a03v18n2.pdf) · [Shi et al., §2.1, tabla 1 y limitaciones](https://doi.org/10.3390/agriculture16131454) | Tier 1, textos completos. Alta para valores por sitio y alcance del modelo. | En Cusco, la media más baja se registró en un sitio con producción. El estudio no aisló el efecto de altitud, temperatura ni variabilidad. Shi modeló bolsas de otros géneros como masa pasiva, sin calor respiratorio. La cita se retira como respaldo de un aumento de 4–8 °C, desfase fijo, daño a una temperatura concreta o EWMA obligatoria. Se conserva la oportunidad de medición de ARK-012 y la referencia a las protecciones de ingeniería vigentes. |
| [Cenicafé, boletín 28, §3.7, pp. 44–48](https://biblioteca.cenicafe.org/bitstream/10778/583/1/028.pdf) · [DOC-0140 A9](genetica_sustratos_shiitake_2026-11-04/informe.md) · [DOC-0141 S9](genetica_sustratos_shiitake_2026-11-04/bibliografia.md) | Tier 2, investigación institucional. El PDF devolvió HTTP 403 en diciembre. La verificación se apoya en la relectura del original de noviembre. | Corregir en DOC-0007 y `paper_006` la atribución de T2: 57,6 % L13 con tratamiento térmico y 75,7 % L4055 con esterilización. Ambas cifras son rendimiento sobre bolsas sembradas. La eficiencia media del boletín considera solo las productivas. |
| [Cornell, forzado de troncos](https://smallfarms.cornell.edu/projects/mushrooms/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/5-forcing-bolts/) · [Lee et al., Mycobiology 40:164–167](https://pmc.ncbi.nlm.nih.gov/articles/PMC3483392/) · [Auditoría del 14 de diciembre](verificacion_cuaderno_shiitake_64_fuentes_2026-12-14.md) | Cornell es extensión Tier 1, guía completa. Lee es Tier 1, fase vegetativa identificada por registro editorial y corroboración previa de la KB. Referencia local de ingeniería de confianza baja. | La inmersión en troncos maduros aporta un término de comparación. Los datos de ventilación en bolsa corresponden a crecimiento vegetativo. El CO₂ provisional se consigna en la sección del piloto con su caducidad y validación SH09. Los antecedentes de 1.200 y 1.500 ppm carecen de respaldo primario para un umbral de cámara. |

## Calidad, uso culinario e inocuidad

| Fuente y localizador | Lectura y confianza | Hallazgo e incorporación |
|---|---|---|
| Cornell, [cosecha](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/6-harvesting-shiitake/) y [conservación](https://smallfarms.cornell.edu/resources/methods-of-commercial-mushroom-cultivation-in-the-northeastern-united-states/7-storage-preservation/) · [Schill et al., resultados](https://pmc.ncbi.nlm.nih.gov/articles/PMC8070540/) | Tier 1, guías y artículo completos. Alta para las descripciones. Media para transferencia a bloques locales. | Cosecha con láminas visibles y margen aún curvo como referencia observable. El estudio austríaco de venta minorista documenta deterioro bajo refrigeración. La vida útil local requiere seguir empaque, frío y calidad microbiológica. |
| [Zhang et al., tablas 1 y 4 y §§3.5–3.6](https://pmc.ncbi.nlm.nih.gov/articles/PMC8622265/) · [FDA, actividad de agua](https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/inspection-technical-guides/water-activity-aw-foods) | Estudio Tier 1 y orientación técnica oficial, consultados completos. Alta para resultados de las muestras y principio físico. | Distinguir umami y aroma. El secado cambia el perfil volátil según el método. En Zhang, el 5′-GMP no difirió significativamente entre tratamientos. Medir actividad de agua por separado de la humedad total al validar un producto seco. |
| [Boels et al.](https://pubmed.ncbi.nlm.nih.gov/35404185/) · [Nguyen et al.](https://pubmed.ncbi.nlm.nih.gov/28054338/) | Tier 1, resúmenes de serie retrospectiva y revisión sistemática de casos. Media para asociación, baja para mecanismo o incidencia. | La dermatitis flagelada se asocia al shiitake crudo o poco cocido. Recomendar cocción completa sin fijar un tiempo o temperatura a partir de series clínicas. |
| [Dai et al.](https://pubmed.ncbi.nlm.nih.gov/25866155/) · [Yoshino et al.](https://pubmed.ncbi.nlm.nih.gov/27501505/) · [Enman et al.](https://pubmed.ncbi.nlm.nih.gov/17256958/) · [Won et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC6049636/) · [INVIMA, Resolución 810, arts. 23 y 25–26](https://normograma.invima.gov.co/compilacion/docs/resolucion_minsaludps_0810_2021.htm) | Tier 1, resúmenes de los dos ensayos humanos y del análisis de eritadenina, artículo UV-B y norma oficial. Alta para hallazgos analíticos. Transferencia clínica al producto local sin demostrar. | Dai midió biomarcadores en un ensayo dietario breve; Yoshino estudió lentinano purificado en una intervención farmacéutica. Enman describe variación de eritadenina entre cepas y Won conversión de ergosterol a D₂ bajo UV-B. Sustentar cualquier declaración en evidencia del producto y normativa aplicable. |

## Resultado y preguntas que siguen abiertas

La evidencia coincide en registrar identidad del material, soporte, madurez, ambiente y oleadas antes de comparar rendimientos. La auditoría corrige las atribuciones a Cenicafé, Gaitán-Hernández y Shi. Añade identidad, contexto histórico, morfología de cosecha, sabor y dermatitis al perfil. El capítulo de Chang y Miles queda citado con el alcance de lectura documentado previamente en la KB.

Para Tenjo siguen abiertos la clase térmica del inóculo recibido, la madurez que predice mejor la respuesta a inducción, el vínculo entre caudal, CO₂ y morfología, y la vida útil en el empaque y cadena de frío reales. Estas preguntas están cubiertas por la especificación del lote y las [preguntas abiertas](unresolved_questions.md). Los límites técnicos de los estudios deben acompañar cualquier interpretación de los resultados locales.
