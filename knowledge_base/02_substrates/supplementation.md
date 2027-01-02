---
title: Suplementación de Sustratos
document_id: DOC-0014
category: substrates
load_priority: selective
last_reviewed: 2027-01-02
confidence: high
primary_sources:
  - Stamets 2000
  - Cotter 2014
  - Atila 2019 (paper_024)
  - Zied & Pardo-Giménez 2017
  - Rodríguez Valencia & Jaramillo López 2005 (Cenicafé — paper_006)
related_documents:
  - substrate_library.md
  - sterilization.md
  - contamination.md
  - ../09_research/active_research_knowledge.md
status: active
---

# Executive Summary
La suplementación agrega fuentes de nitrógeno y carbono disponible al sustrato base para aumentar la Biological Efficiency (BE). El trade-off es claro: más suplementación → mayor BE pero también mayor riesgo de contaminación y obligatoriedad de esterilización.

# Research Consensus

## Riesgo de Contaminación con Suplementación Alta
**Consensus**
Supported by:
- Stamets 2000
- Cotter 2014
- Zied 2017

La suplementación nitrogenada aumenta la presión de bacterias y *Trichoderma*, y el riesgo crece cuando el sustrato suplementado se pasteuriza en vez de esterilizarse. Ninguna fuente de este KB cuantifica una tasa de contaminación para un nivel de suplementación dado (la cifra anterior, «>50 % de contaminación con >20 % de suplemento», no tenía fuente y se retiró el 2026-11-28).
**Strength of evidence:** dirección del efecto respaldada por las guías citadas; magnitud no cuantificada.
**Conflicting evidence:** hay estudios de *L. edodes* en sustratos pasteurizados (Xiong et al. 2019; Levanon et al. 1993; Gaitán-Hernández et al. 2014 — paper_023, resumen p. 467, paja pasteurizada a 65 °C/1 h). Ver `sterilization.md`, «Pasteurización como alternativa condicionada».

# Core Principles
- Regla del proyecto (DEC-013): el sustrato suplementado de shiitake se esteriliza a 121 °C. Es una elección conservadora del proyecto, no un umbral universal de suplementación (`sterilization.md`).
- Los aditivos de calcio (yeso CaSO₄ y carbonato CaCO₃) a dosis de 0,5–2 % son los únicos aditivos de la tabla que no aportan nitrógeno ni carbono fácilmente disponible.
- El autoclave está por ahora en Bogotá (propietario, 2027-01-02). La restricción vigente es no producir bloques suplementados hasta incorporar los registros del 1941X y validar el ciclo con la carga real (`../FARM_BRAIN.md`). El suplemento del lote 1 lo fija DOC-0127 (DEC-033).

# Technical Details

## Suplementos Comunes

| Suplemento | Función | Dosis Típica | Riesgo Contaminación |
|---|---|---|---|
| Salvado de trigo/arroz | Fuente N y carbono disponible | 10–20% | Alto — requiere esterilización |
| Harina de soya (desgrasada) | Fuente N de alta calidad | 5–15% | Muy alto — esterilización estricta |
| Cascarilla de avena (oat hulls) | Carbono + estructura | 30–50% | Moderado (lignocelulosa) |
| Yeso (CaSO₄ · 2H₂O) | Calcio y azufre, estructura (casi neutro: no eleva el pH) | 1–2% | Bajo — compatible con pasteurización |
| Carbonato de calcio (CaCO₃) | Buffer alcalino: eleva y amortigua el pH | 0.5–1% | Muy bajo |

## Niveles de Suplementación y Tratamiento Térmico

| Nivel | Suplementación típica | Tratamiento térmico | BE Referencia Literatura | Riesgo microbiológico |
|---|---|---|---|---|
| Sin suplementar | 0% | Pasteurización suficiente (Pleurotus) | 50–70% | Bajo |
| Bajo | 1–2% yeso + cascarilla de baja carga de nitrógeno | Pasteurización suficiente | 60–80% | Bajo–Medio |
| Moderado | 10–20% salvado de trigo/arroz | **Esterilización obligatoria (121 °C)** | 70–100% | Alto si no se esteriliza |
| Alto (Master's Mix / Enriquecido) | 20–50% cascarilla soya / salvados | **Esterilización estricta (121 °C)** | 80–120% | Crítico — esterilización validada |

*Nota: Las eficiencias biológicas corresponden a referencias bibliográficas externas sin cita ni especie; no constituyen metas garantizadas del proyecto sin medición sistemática de masa seca. No aplican a shiitake: en roble con ~20 % de salvado se reportan 54,8 % (Xu 2020, 3 oleadas), 48,7 % (Gao 2020, 1 oleada) y 24–261 % según la cepa (Ramírez-Carrillo & Leal-Lara 2002, 3 oleadas); ver `01_species/lentinula_edodes.md` y DOC-0165.*

## Química del Suplemento y Límites de la Relación C:N (Atila 2019 — paper_024; ARK-008, ARK-009)

La relación C:N es un metadato de control indispensable, pero **no es una variable de optimización aislada**:
- La respuesta fúngica depende primordialmente de la química molecular del suplemento (fuente de nitrógeno proteico, aminoácidos libres, lignina residual, presencia de polifenoles y taninos).
- Atila (2019) evidenció que formulaciones con C:N similar producen resultados biológicos diametralmente opuestos: suplementos agroindustriales ricos en compuestos fenólicos inhibidores (ej. orujo de nuez verde) deprimen el crecimiento: al 20 % la cáscara verde de nuez no permitió producción de *L. edodes* y rindió poco en *H. erinaceus*, mientras que residuos como orujo de uva estimulan vigorosamente el rendimiento.
- Todo residuo o suplemento agroindustrial regional (salvados, afrecho cervecero, subproductos de café) debe evaluarse por su química específica, digestibilidad enzimática y toxicidad fúngica antes de aprobarse en receta de lote.

## Compuestos Minerales — El Buffer de Yeso y Carbonato
- **Yeso ($CaSO_4 \cdot 2H_2O$):** 1–2% del peso seco. Aporta Ca²⁺ y sulfato, acondiciona la estructura física y evita compactación. Es una sal casi neutra: no eleva el pH de forma apreciable. (Corregido el 2026-11-28: decía que mantenía el pH en 6,0–6,8.)
- **Carbonato de Calcio ($CaCO_3$):** 0,5–1% del peso seco. Buffer alcalino contra acumulación ácida por metabolitos; es el aditivo que eleva el pH. En shiitake (Furlan et al. 2026, eucalipto + 20 % salvados, bolsa de 2 kg, 4 oleadas, BE en base seca), 1 % de CaCO₃ rindió más que 0 % y 2 %, y el yeso a 2,5–5 % bajó el pH y la BE; el pH tras esterilizar quedó entre 5,0 y 6,8 (DOC-0165).
- **Cal hidratada ($Ca(OH)_2$):** la usa la receta piloto de shiitake al 1 % (DEC-033). Li et al. 2023 (*Front. Microbiol.* 14:1290180) probaron 1, 3 y 5 % en *L. edodes*: subieron los polisacáridos y las enzimas que degradan lignina durante la película marrón; el resumen no reporta pH ni BE. Es mucho más alcalina que el carbonato y no hay estudio que la compare con 1 % de CaCO₃ midiendo pH antes y después de esterilizar (SH10).
- **Dosis de referencia de calcio:** Cenicafé (paper_006, §3.2 «Preparación de los sustratos», p. 23) dice que con cantidades de $CaCO_3$ o $CaSO_4$ «superiores a 0,6% se estabiliza la producción», y recomienda añadir al menos esa cantidad. **Corregido el 2026-12-25:** esta ficha lo describía como «el porcentaje mínimo usado», que no es lo que dice la fuente; la fuente lo plantea como un piso recomendado (`metadata/substrates.yaml`, `minimum_percent_reported`). Es una dosis reportada, no un mínimo demostrado; el efecto de dosis menores no está medido. (Corregido el 2026-12-06: decía «mínimo funcional»; DOC-0163.)

## Especificación para Tenjo — Fase 1 (Alineación con DEC-013)

Bajo la vigencia de **DEC-013**, la especie de arranque es *Lentinula edodes* (shiitake):
1. **Sustrato base:** Serrín de madera dura (roble) con suplementación controlada (10–20% salvado de trigo o cereal local trazable) y 1–2% yeso/carbonato.
2. **Tratamiento térmico:** **Esterilización estricta por vapor a presión a 121 °C** en el esterilizador All American 1941X presente en sitio.
3. **Restricción operativa:** No inocular bloques suplementados hasta completar el comisionamiento térmico del autoclave con termocuplas y carga representativa (`06_operations/operational_commissioning.md`).
4. **Pleurotus en paja pasteurizada:** Permanece como línea secundaria futura documentada; no constituye el sistema de partida de Fase 1.

# Best Practices
- En este proyecto, el sustrato suplementado se esteriliza en autoclave a 121 °C (DEC-013) con un ciclo validado; pasteurizar sustrato suplementado es una hipótesis de proceso separada (`sterilization.md`).
- Medir y registrar la humedad inicial por pérdida de peso en horno antes y después de mezclar.
- Documentar porcentaje de suplementación, base seca y lote de materia prima en la ficha del lote (`batch_tracking.md`).
- Verificar ausencia de contaminantes químicos o antifúngicos en maderas y salvados.

# Common Failure Modes
| Fallo | Causa | Solución |
|---|---|---|
| Contaminación por *Trichoderma* verde | Suplemento pasteurizado o esterilización incompleta | Validar ciclo térmico a 121 °C con termocupla en el núcleo del bloque |
| Podredumbre bacteriana (*wet spot*) | Exceso de agua libre + alto nitrógeno soluble | Ajustar Field Capacity a 60–65%; verificar escurrido |
| Aborto de primordios / crecimiento inhibido | Compuestos fenólicos o taninos tóxicos en suplemento (paper_024) | Sustituir suplemento por salvado de trigo tradicional |
| Desbalance de pH | Falta de buffer mineral | Incluir 1% CaCO₃ + 1% CaSO₄ (combinación sin fuente; en shiitake, el yeso a 2,5–5 % bajó el pH y la BE en Furlan 2026; DOC-0165) |

# Open Questions
- ¿Disponibilidad y pureza de salvado de trigo limpio en molinos de la Sabana de Bogotá?
- ¿Respuesta de la cepa local de shiitake a sustitución parcial de salvado con afrecho de cervecería seco?

# References
- Atila, F. (2019). The use of phenolic-rich agricultural wastes for *Hericium erinaceus* and *Lentinula edodes* cultivation. *Ege Üniversitesi Ziraat Fakültesi Dergisi*, 56. https://doi.org/10.20289/zfdergi.528957 [paper_024]. Corregida el 2026-11-28 (corrección verificable): identidad según `09_research/p0_reprocessed_sources_2026-08-13.md`; la cita anterior (*Scientia Horticulturae* 254) no corresponde al DOI registrado.
- Cotter, T. (2014). *Organic Mushroom Farming and Mycoremediation*. Chelsea Green.
- Rodríguez Valencia, N. & Jaramillo López, C. (2005). *Cultivo de hongos medicinales en residuos agrícolas de la zona cafetera*. Cenicafé/FNC, Chinchiná, Caldas. [paper_006]
- Stamets, P. (2000). *Growing Gourmet and Medicinal Mushrooms*. Ten Speed Press. pp. 61–70.
- Zied, D.C. & Pardo-Giménez, A. (2017). *Edible and Medicinal Mushrooms*. Wiley-Blackwell.
