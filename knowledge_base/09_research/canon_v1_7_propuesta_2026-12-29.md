---
title: "Propuesta de CANON v1.7 para la revisión del 2026-12-29"
document_id: DOC-0157
category: research
load_priority: on_request
last_reviewed: 2026-12-01
status: draft
authority: advisory_research
confidence: high
related_documents:
  - preparacion_revision_canon_2026-12-29.md
  - ../SETAS_DE_LA_PENA_CANON.md
  - ../DECISIONS.md
  - ../00_project/REPOSITORY_MAP.md
  - ../INDEX.yaml
---

> Borrador para aprobar o corregir en la revisión del 2026-12-29. **No se aplica antes.** Desarrolla las recomendaciones del dossier DOC-0155 elegidas por el propietario el 2026-12-01: A1, A3, A4, A6, el residuo de §5, A2 (b), A5 (b), A7 (b) y A8 (a). Cada cambio da el texto vigente (CANON v1.6) y el propuesto. Al aprobarse se aplica con la decisión del §3, se actualiza el pie del CANON y se corren `python3 scripts/generate_index.py --check` y `python3 scripts/quality/check_repository.py`.

# Propuesta de CANON v1.7

## 1. Cambios al CANON

### C1 — §4: la regla de fases aplica a fases de capacidad productiva (A5 b)

**Vigente:**
> Physical infrastructure phases are defined in `04_facility/master_blueprint.md`. By default, no phase is initiated before the preceding phase has produced at least one documented production cycle. Starting a phase earlier is a documented deviation (Section 16.1).

**Propuesto:**
> Physical infrastructure phases are defined in `04_facility/master_blueprint.md`. By default, no phase that adds production capacity is initiated before the preceding production phase has produced at least one documented production cycle. Characterization and commissioning phases that precede the first production lot — site survey, capacity model, a representative test cell, equipment qualification — are exempt, because they cannot produce a cycle and exist to lower the risk of the first one. Starting a capacity phase earlier is a documented deviation (Section 16.1).

**Por qué:** `master_blueprint.md` define las Fases 0–1C (caracterización y comisionamiento) antes de la 1D (primer lote). Con el texto vigente, ese plan es una desviación permanente sin entrada en `DECISIONS.md`.

### C2 — §5: residuo «Phase 1»

**Vigente:** «Agar technique is developed under SAB discipline in Phase 1 precisely so that the skills are in place before the equipment arrives.»
**Propuesto:** «Agar technique is developed under SAB discipline in Level 1 precisely so that the skills are in place before the equipment arrives.»

### C3 — §9: calificación de evidencia por Tier (A6)

**Vigente:**
> Research findings are not incorporated into SOPs without explicit citation and evidence strength rating. The rating system uses a five-star scale defined in `09_research/literature_database.md`.

**Propuesto:**
> Research findings are not incorporated into SOPs without explicit citation and an evidence class: field-measured, Tier 1, Tier 2, Tier 3/hypothesis, or unverified (as defined above and in `AGENTS.md` §5). A star rating, where used, expresses relevance to the project, not evidence strength.

### C4 — §10: registros de lote en Setas OS (A1)

**Vigente:** «**Operational knowledge** — Current equipment configuration, active SOPs, production schedules, batch logs. Changes as the project evolves. Stored in `05_equipment/`, `06_operations/`, and `FARM_BRAIN.md`.»
**Propuesto:** «**Operational knowledge** — Current equipment configuration, active SOPs, production schedules. Changes as the project evolves. Stored in `05_equipment/`, `06_operations/`, and `FARM_BRAIN.md`. Batch records are operational evidence and live in Setas OS (DEC-032); `06_operations/batch_tracking.md` defines what they must contain.»

### C5 — §11: tabla de tipos de documento (A1, A3)

| Fila | Vigente | Propuesto |
|---|---|---|
| Architecture | `README_MCP.md` | `knowledge_base/AGENTS.md` |
| Batch Log | `06_operations/batch_tracking.md` | Setas OS (format: `06_operations/batch_tracking.md`) |

### C6 — §13: métricas sin umbral operativo (A7 b)

| Métrica | Umbral vigente | Umbral propuesto | Documento vigente | Documento propuesto |
|---|---|---|---|---|
| FAE Compliance | ≥90% | Pending — no approved FAE range per lot | `05_equipment/environmental_control.md` | sin cambio |
| Knowledge Growth | ≥1 per cycle | sin cambio | `09_research/literature_database.md`, batch logs | `LESSONS_LEARNED.md`, batch records |

Y en el párrafo que sigue a la tabla, después de «…record them as pending, and that is the governing state.»: «FAE Compliance is computed only once a lot specification approves an FAE range.»

**Por qué:** la métrica se calcula sobre «hours within target FAE range» y no existe rango aprobado (`FARM_BRAIN.md`; `05_equipment/environmental_control.md`). Knowledge Growth mide aprendizaje de ciclo, que se registra en `LESSONS_LEARNED.md`, no en el registro de literatura.

### C7 — §14.1: la membresía del nivel 2 sale del CANON (A2 b, A3)

**Vigente:** lista de nueve documentos bajo «2. Governance Standards» (los dos `AGENTS.md`, `EDITORIAL_GUIDELINES.md`, `SYSTEM_FLOW.md`, `AI_AGENT_PROTOCOL.md`, `KNOWLEDGE_ARCHITECTURE.md`, `IDENTIFIER_STANDARD.md`, `REPOSITORY_MAP.md`, `README_MCP.md`).

**Propuesto:**
> 2. Governance Standards — the documents in the Governance Standards Register of `00_project/REPOSITORY_MAP.md`, in the order given there. The register is changed only by a `DECISIONS.md` entry; changing it does not revise this document.

Los niveles 3 a 9 se quedan como están: nombran carpetas y no cambian cuando se añade un documento.

**Registro nuevo en `00_project/REPOSITORY_MAP.md`** («Governance Standards Register», en este orden):

| Orden | Documento | Rol |
|---|---|---|
| 1 | `AGENTS.md` (raíz) | Contrato operativo de agentes (DEC-026) |
| 2 | `knowledge_base/AGENTS.md` | Reglas de la KB para agentes (DEC-026) |
| 3 | `SYSTEM_FLOW.md` | Flujos del sistema |
| 4 | `KNOWLEDGE_ARCHITECTURE.md` | Sistemas 1 y 2, madurez del conocimiento |
| 5 | `IDENTIFIER_STANDARD.md` | Identificadores |
| 6 | `REPOSITORY_MAP.md` | Navegación y este registro |
| 7 | `EDITORIAL_GUIDELINES.md` | Referencia, subordinada a 1–2 |
| 8 | `AI_AGENT_PROTOCOL.md` | Referencia, subordinada a 1–2 |

`README_MCP.md` sale del registro (A3): es una guía de carga sin autoridad propia desde DEC-028, igual que `SYSTEM_MAP.md`.

**Efecto:** registrar un documento de gobierno nuevo deja de exigir una versión del CANON. DEC-031 tuvo que publicar la v1.6 solo para eso.

### C8 — §14.2 punto 3 (A1)

**Vigente:** «3. Batch records (`06_operations/batch_tracking.md` entries)»
**Propuesto:** «3. Batch records in Setas OS (content defined by `06_operations/batch_tracking.md`)»

### C9 — §19: documentos de estado actual (A4)

**Vigente:**
> `FARM_BRAIN.md` is the canonical current-state document. It is updated whenever any of the above events occurs. A `FARM_BRAIN.md` that is more than two weeks out of date is operationally unreliable.

**Propuesto:**
> The Operational State documents of Section 14.2 — `CURRENT_OPERATIONS.md` first, then `FARM_BRAIN.md` — hold the current state. They are updated whenever any of the above events occurs. Either one that is more than two weeks out of date is operationally unreliable.

### C10 — Pie del documento

`version: 1.7`, «Architectural Reference Document — v1.7», «Document version: 1.7», «Effective date: <fecha de aprobación>», «Supersedes: v1.6», y la próxima revisión programada que decida el propietario (propuesta: 2027-06-29, seis meses, dentro del ciclo de 6–12 meses de `ARCHITECTURE_STATUS.md`).

## 2. Cambio fuera del CANON: vocabulario de `status` (A8 a)

- Esquema de `INDEX.yaml` (`status.controlled_vocabulary`): `[draft, active, deprecated, superseded]` → `[draft, active, canonical, deprecated, superseded]`, con la descripción «`canonical`: reserved for the CANON and the Governance Standards Register».
- `00_project/EDITORIAL_GUIDELINES.md` §5.2: quitar «which the schema does not list yet».
- Comprobar con `generate_index.py` que las entradas `canonical` dejan de normalizarse a `null` o a `active`.

## 3. Borrador de la decisión

```markdown
## DEC-0NN — CANON v1.7: revisión programada del 2026-12-29

**Fecha:** 2026-12-29
**Estado:** Activa
**Área:** Arquitectura / Gobernanza

**Problema:** La revisión programada (DEC-024, DEC-026) encontró ocho puntos en los que el
CANON v1.6 describe un proyecto distinto del actual (DOC-0155): registros de lote fuera de
Setas OS, membresía del nivel 2 que obliga a versionar el CANON, README_MCP con autoridad que
ya no tiene, estado actual centrado en FARM_BRAIN, regla de fases incompatible con el plan
de instalaciones, calificación por estrellas frente a Tier, una métrica FAE sin rango y un
residuo de «Phase 1».

**Alternativas evaluadas:** ver DOC-0155 §3 (opciones por punto).

**Decisión:** CANON v1.7 según DOC-0157 §1 (C1–C10); registro de estándares de gobierno en
`REPOSITORY_MAP.md`; `canonical` en el vocabulario de `status` (DOC-0157 §2).

**Lo que esta decisión no cambia:** los Principios (§3), las Prioridades (§12), el orden de
ingeniería (§15), el orden de los niveles de §14.1, ni ningún parámetro biológico.

**Justificación:** CANON §21 (conflicto con la realidad del proyecto) y §14.3 (fuente única
de precedencia).

**Criterio de revisión:** próxima revisión programada del CANON.

**Documentos afectados:** `SETAS_DE_LA_PENA_CANON.md`, `00_project/REPOSITORY_MAP.md`,
`00_project/SYSTEM_MAP.md`, `00_project/EDITORIAL_GUIDELINES.md`, `INDEX.yaml`, `CHANGELOG.md`.
```

## 4. Comprobaciones al aplicar

- `00_project/SYSTEM_MAP.md`: la fila del nivel 2 remite al registro (es copia de §14.1 y no puede desviarse).
- `00_project/ARCHITECTURE_STATUS.md`: añadir la decisión a la tabla de precedentes.
- `00_project/ROADMAP.md`: cerrar la deuda «CANON §14.1 hardcoded tier-membership lists».
- Buscar citas a «CANON v1.6» que deban seguir apuntando a esa versión (decisiones históricas: sin cambio).
