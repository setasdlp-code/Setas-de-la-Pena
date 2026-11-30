---
title: README_MCP — Instrucciones de Recuperación para Modelos de Lenguaje
document_id: DOC-0052
category: project
load_priority: always
last_reviewed: 2026-11-28
status: active
---

# README_MCP — Instrucciones de Recuperación para Modelos de Lenguaje

**Proyecto:** Setas de la Peña — Cultivo de setas gourmet y medicinales, Tenjo, Colombia
**Este archivo define cómo navegar la knowledge base de forma eficiente.**

---

## Regla Principal

**Carga primero [`AGENTS.md`](./AGENTS.md)** (contrato de agentes del KB, DEC-026) y luego solo los documentos que la pregunta necesita, usando `INDEX.yaml` para ubicarlos. `CURRENT_OPERATIONS.md` y `FARM_BRAIN.md` sirven para preguntas sobre **qué está pasando ahora**; no establecen qué es correcto ni requerido. Cuando dos documentos discrepan, manda `SETAS_DE_LA_PENA_CANON.md` §14 — este archivo no define precedencia (DEC-028).

---

## Jerarquía de Carga

### ALWAYS LOAD
```
knowledge_base/AGENTS.md
```
Reglas de carga, evidencia y autoridad de edición. Para estado operacional actual, añadir `CURRENT_OPERATIONS.md` (y `FARM_BRAIN.md` para prioridades y restricciones) solo si la pregunta es sobre el estado presente.

---

### RETRIEVE SELECTIVELY
Cargar solo si la pregunta lo requiere específicamente.

| Si la pregunta es sobre... | Cargar |
|---|---|
| Parámetros de cultivo de una especie | `01_species/{especie}.md` |
| Sustratos, recetas, pasteurización | `02_substrates/{tema}.md` |
| Spawn, agar, liquid culture | `03_spawn/{tema}.md` |
| Layout, zonas, workflow de producción | `04_facility/{tema}.md` |
| Sensores, ESPHome, autoclave, LAF | `05_equipment/{tema}.md` |
| QC, trazabilidad, limpieza, cronograma | `06_operations/{tema}.md` |
| Datos estructurados (especies, equipos, KPIs) | `metadata/{archivo}.yaml` |

---

### USE ONLY WHEN REQUESTED
No cargar por defecto — solo si el usuario pregunta explícitamente sobre estos temas.

| Si la pregunta es sobre... | Cargar |
|---|---|
| Marca, identidad visual, packaging | `08_brand/{tema}.md` |
| Precios, mercado, proveedores, economía | `07_business/{tema}.md` |
| Literatura científica, resúmenes de investigación | `09_research/{tema}.md` |
| Citas bibliográficas específicas | `references/bibliography.md` |

---

## Reglas de Uso

**1. Estado actual ≠ norma.**
`CURRENT_OPERATIONS.md` y `FARM_BRAIN.md` responden qué está pasando ahora. Qué parámetro, procedimiento o decisión rige lo establecen `DECISIONS.md` y los documentos canónicos (`01_species/`–`05_equipment/`, SOPs en `06_operations/`).

**2. Precedencia.**
La precedencia está definida únicamente en `SETAS_DE_LA_PENA_CANON.md` §14 (autoridad normativa y estado operacional son ejes distintos). Para decisiones de cultivo, consulta `09_research/` solo como justificación y `references/bibliography.md` solo para citas formales.

**3. No repitas contenido entre archivos.**
Si `01_species/lentinula_edodes.md` referencia `02_substrates/substrate_library.md`, no cargues ambos completos — carga el más relevante para la pregunta.

**4. Usa research para revisar SOPs, no para operaciones cotidianas.**
`09_research/research_summaries.md` y `literature_database.md` son para validar o actualizar protocolos, no para responder "¿a qué temperatura pasteurizo?"

**5. Cita siempre la fuente y nivel de confianza.**
Al dar información técnica, indica de dónde viene:
- `[DECISIONS.md DEC-###]` — decisión vigente
- `[CURRENT_OPERATIONS]` / `[FARM_BRAIN]` — estado operacional actual
- `[01_species/lentinula_edodes.md]` — evidencia curada para la especie prioritaria
- `[book_007, capítulo 13]` — respaldo bibliográfico; no equivale a setpoint aprobado
- `[estimado, ★★★☆☆]` — dato no verificado en campo

**6. Cuando haya incertidumbre, dilo.**
Si el dato no está en la knowledge base o es una estimación, indicarlo explícitamente. Ver `09_research/unresolved_questions.md` para preguntas actualmente sin respuesta.

---

## Restricciones Críticas (Resumen Rápido)

Estas restricciones aplican en TODOS los documentos y respuestas:

- [DESCARTADO] VIVOSUN H05 como sensor de HR — nunca usar su lectura; sesgo medido de +30–35%.
- [DESCARTADO] Timer mecánico como respaldo de FAE.
- [BLOQUEO] No iniciar el lote 1 sin spawn de shiitake trazable, formulación aprobada y ciclo de autoclave validado con carga representativa.
- [BLOQUEO] No convertir minutos de ventilador en cambios de aire por hora sin volumen efectivo y caudal medido bajo presión.
- [BLOQUEO] No fijar temperatura, HR, CO₂, luz o choque frío universales para shiitake antes de identificar la cepa y aprobar la especificación del lote.
- [REGULATORIO] No publicar claims medicinales sin evidencia específica y revisión de requisitos INVIMA.
- [OBLIGATORIO] SCD30: `altitude_compensation: 2600` en ESPHome.
- [ESTADO] *Lentinula edodes* es la especie prioritaria de arranque; *P. djamor* permanece como candidato futuro.

---

## División de Responsabilidades Claude / ChatGPT

| Tarea | Herramienta |
|---|---|
| Parámetros técnicos, automatización, SOPs, protocolos | **Claude + esta knowledge base** |
| Copywriting, marketing, posts redes sociales | **ChatGPT** |
| Generación de imágenes, packaging visual | **ChatGPT + DALL-E** |
| Documentación interna, análisis, decisiones técnicas | **Claude** |

---

## Estructura de la Knowledge Base

```
knowledge_base/
├── AGENTS.md              ← CARGAR SIEMPRE (contrato de agentes)
├── SETAS_DE_LA_PENA_CANON.md  ← precedencia (§14)
├── DECISIONS.md           ← decisiones vigentes
├── CURRENT_OPERATIONS.md  ← estado operacional actual
├── FARM_BRAIN.md          ← prioridades y restricciones actuales
├── README_MCP.md          ← Este archivo
├── 00_project/            mission, principles, glossary, estándares
├── 01_species/            djamor, erinaceus, ostreatus, edodes, lucidum
├── 02_substrates/         substrate_library, pasteurization, sterilization,
│                          supplementation, contamination
├── 03_spawn/              grain_spawn, agar, lc, culture_storage
├── 04_facility/           master_blueprint, fruiting, incubation,
│                          laboratory, workflow
├── 05_equipment/          environmental_control, martha, autoclaves,
│                          laminar_flow, mixers
├── 06_operations/         quality_control, batch_tracking,
│                          production_schedule, cleaning
├── 07_business/           economics, colombian_market, suppliers, pricing
├── 08_brand/              identity, illustration_style, packaging
├── 09_research/           literature_database, literature_index,
│                          research_summaries, unresolved_questions
├── references/            bibliography.md
└── metadata/              species.yaml, equipment.yaml,
                           substrates.yaml, kpis.yaml
```

---

*Este archivo no se actualiza frecuentemente — es la arquitectura de la knowledge base, no el estado operacional. Para estado operacional, ver `CURRENT_OPERATIONS.md` y `FARM_BRAIN.md`.*
