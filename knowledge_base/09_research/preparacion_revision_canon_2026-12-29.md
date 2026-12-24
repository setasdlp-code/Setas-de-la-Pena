---
title: "Preparación de la revisión del CANON — 2026-12-29"
document_id: DOC-0155
category: research
load_priority: on_request
last_reviewed: 2026-12-23
status: draft
authority: advisory_research
confidence: high
related_documents:
  - ../SETAS_DE_LA_PENA_CANON.md
  - ../DECISIONS.md
  - revision_estandares_00_project_2026-11-28.md
  - auditoria_kb_y_vacios_2026-11-28.md
  - ../00_project/ROADMAP.md
  - ../00_project/KNOWLEDGE_ARCHITECTURE.md
  - ../04_facility/master_blueprint.md
  - ../CURRENT_OPERATIONS.md
---

> Dossier de preparación. No modifica el CANON ni ninguna decisión: cada punto propone opciones y queda pendiente de la decisión del propietario en la revisión. Corte: CANON v1.6 (DEC-031) y `DECISIONS.md` hasta DEC-032, 2026-11-30.

# Preparación de la revisión del CANON — 2026-12-29

> **Actualización 2026-12-01.** El propietario eligió las recomendaciones A2 (b), A5 (b), A7 (b) y A8 (a). El texto completo de CANON v1.7 está en `canon_v1_7_propuesta_2026-12-29.md` (DOC-0157). `CURRENT_OPERATIONS.md` quedó revisado el 2026-12-01 (A4): 0 lotes, y el comisionamiento del 1941X declarado completo por el propietario, con los registros pendientes de incorporar. La auditoría de DEC-025 está en `auditoria_dec025_controlador_69pro_2026-12-01.md` (DOC-0156).

> **Actualización 2026-12-23.** Cambios desde el corte:
>
> - **Decisiones nuevas.** DEC-033 (lote 1) y DEC-035 (auditoría delegada) están activas. DEC-034 (simplificación del piloto) sigue como «Propuesta» en `DECISIONS.md`, aunque el PR #563 que la contiene se fusionó el 2026-12-01. Su texto condicionaba la aprobación a la revisión de ese PR. **Decisión requerida:** confirmar si pasa a Activa; de eso depende si DOC-0162 rige la ejecución del lote 1.
> - **Parámetros piloto (§1, fila DEC-026).** Ya hay tres registros «Piloto en Tenjo», ninguno vencido: aire de incubación (`lote1_shiitake_especificacion_ambiental.md`, revisión 2027-03-01), higiene del remojo (`remojo_shiitake_sop_piloto_v1.md`, 2027-03-01) y CO₂ de fructificación (`../01_species/lentinula_edodes.md`, 2027-03-14).
> - **DEC-023 (§2).** Su criterio de revisión se activa antes de cargar más de cuatro bolsas, y el lote 1 aprobado son 30. DEC-034 propone cómo resolverlo.
> - **Estado operacional (A4).** La última confirmación del propietario es del 2026-12-01; el 2026-12-29 superará las dos semanas de §19. Conviene confirmar antes lotes, spawn, registros del 1941X y las cinco tareas vencidas de `../CURRENT_OPERATIONS.md`.

## 1. Qué se revisa ese día

| Revisión programada | Origen | Criterio que hay que evaluar | Estado al 2026-11-30 |
|---|---|---|---|
| CANON (v1.6) | CANON pie de página; DEC-024 | §21: revisar solo si un principio es incorrecto, insuficiente o choca con la realidad del proyecto | Ocho puntos de agenda (§3) |
| DEC-024 (desviación documentada, §16.1) | DEC-024, «Criterio de revisión» | Más de cinco desviaciones activas sobre una misma regla | No se cumple (§2) |
| DEC-026 (vía rápida y parámetros piloto) | DEC-026, «Criterio de revisión» | Una corrección verificable que llegó a una consigna o a la app; un parámetro piloto usado vencido | No se cumple: `check_kb_sync.py` da 0 discrepancias reales; no hay ninguna sección «Piloto en Tenjo» registrada, así que no hay pilotos vencidos |

## 2. Desviaciones activas bajo §16.1

| Decisión | Regla por defecto que deja de lado | Criterio de revisión de la propia decisión | ¿Vence antes del 2026-12-29? |
|---|---|---|---|
| DEC-013 | §5 y §6 (según DEC-024) | Tres ciclos trazables de shiitake, o antes si no hay cepa viable o no se valida la esterilización | Solo si falla la cepa o el autoclave |
| DEC-016 | §5 y §6 (según DEC-024) | Política validada por especie y sustrato | No |
| DEC-019 | No la nombra DEC-024; cepa no identificada en el lote 1 | Fungiilab informa la cepa; los bloques no responden a inducción; o antes de una segunda tanda | Depende del lote 1 |
| DEC-023 | §17 redundancia (sondas de núcleo) | Antes de cargar más de cuatro bolsas o calificar con 30 bloques | Depende del piloto de incubación |

Ninguna regla acumula más de dos desviaciones: el criterio de DEC-024 no se activa. Falta una desviación que debería existir (punto A5).

## 3. Agenda propuesta

### A1. Dónde viven los registros de lote (CANON §10, §11, §14.2)

- **Hallazgo:** DEC-032 declaró que la evidencia operativa (Sistema 2) vive en Setas OS. El CANON sigue diciendo que los registros de lote están en `06_operations/batch_tracking.md`: §10 («batch logs» en `06_operations/`), §11 (tabla, fila «Batch Log») y §14.2 punto 3 («Batch records (`06_operations/batch_tracking.md` entries)»).
- **Propuesta:** §14.2 punto 3 → «Batch records in Setas OS (format and required content: `06_operations/batch_tracking.md`)»; mismo ajuste en §10 y §11. No cambia la precedencia.
- **Decisión requerida:** aprobar la redacción.

### A2. Membresía de niveles fuera del CANON (§14.1)

- **Hallazgo:** para registrar dos archivos (los `AGENTS.md`) hubo que publicar CANON v1.6 (DEC-031). `ROADMAP.md` lo tiene como deuda abierta.
- **Opciones:**
  - (a) Dejar la lista en el CANON. Simple; cada documento de gobierno nuevo exige revisar el CANON.
  - (b) Mantener en §14.1 la regla de los nueve niveles y mover la lista de documentos de cada nivel a `00_project/REPOSITORY_MAP.md`, editable por decisión sin tocar el CANON. Es el patrón que `IDENTIFIER_STANDARD.md` ya usa: la regla en un lugar y el registro en otro.
- **Recomendación:** (b), porque §21 pide que el CANON cambie solo cuando cambian los principios.

### A3. `README_MCP.md` en el nivel 2 y en §11

- **Hallazgo:** desde DEC-028, `README_MCP.md` es una guía de carga que remite a `knowledge_base/AGENTS.md` y a CANON §14; ya no define autoridad. Aun así figura en §14.1 nivel 2 («Governance Standards») y en la tabla de §11 como tipo «Architecture».
- **Propuesta:** sacarlo de §14.1 (no tiene nada que aportar en un conflicto, igual que `SYSTEM_MAP.md`) y en §11 poner `knowledge_base/AGENTS.md` como ejemplo del tipo «Architecture».
- **Decisión requerida:** aprobar o mantener.

### A4. Documento de estado actual (§19)

- **Hallazgo:** §19 llama a `FARM_BRAIN.md` «the canonical current-state document» y lo declara poco fiable si tiene más de dos semanas. §14.2 pone primero `CURRENT_OPERATIONS.md`, y DEC-028 ya alineó §10 con §14.2. Al 2026-11-30, `CURRENT_OPERATIONS.md` tiene `last_reviewed: 2026-11-03` (27 días) y `FARM_BRAIN.md` 2026-11-28.
- **Propuesta:** §19 remite a los documentos de §14.2 y aplica la regla de las dos semanas a ambos.
- **Acción antes de la revisión:** actualizar `CURRENT_OPERATIONS.md` (lotes activos, estado del lote 1, spawn recibido) o registrar que sigue vigente.

### A5. Fases de infraestructura frente a `master_blueprint.md` (§4)

- **Hallazgo:** §4 dice que por defecto ninguna fase empieza antes de que la anterior produzca al menos un ciclo documentado. `04_facility/master_blueprint.md` define las Fases 0, 1A (levantamiento de la marranera), 1B (modelo de capacidad) y 1C (celda interior) **antes** de la Fase 1D (primer lote). Esas fases no pueden producir ciclos, así que el plan vigente y la caseta compacta, con aislamiento ya construido según su `status_note`, contradicen la regla por defecto. No hay ninguna entrada de desviación §16.1 que lo cubra.
- **Opciones:**
  - (a) Registrar una desviación §16.1 para las fases preparatorias, con riesgo aceptado y criterio de revisión.
  - (b) Precisar en §4 que la regla aplica a fases de **capacidad productiva**, no a las de caracterización y comisionamiento que preceden al primer lote.
- **Recomendación:** (b) si el propietario considera que comisionar antes de producir es la ruta de menor riesgo; (a) si quiere que cada fase preparatoria quede como excepción visible.

### A6. Sistema de calificación de evidencia (§9)

- **Hallazgo:** §9 exige que cada hallazgo incorporado a un SOP tenga una calificación de cinco estrellas definida en `09_research/literature_database.md`. Ese archivo usa las estrellas para **relevancia**, no para fuerza de evidencia (p. ej. «Relevance to Setas de la Peña: ★★★★★», línea 128). `AGENTS.md` §5 y `knowledge_base/AGENTS.md` clasifican la evidencia por Tier (field-measured, Tier 1, Tier 2, Tier 3/hipótesis, unverified), y DEC-026 retira las ★ sin sustento.
- **Propuesta:** §9 adopta las clases de Tier como calificación obligatoria; las estrellas quedan como relevancia opcional.
- **Decisión requerida:** aprobar.

### A7. Métricas de §13 sin umbral operativo definido

- **Hallazgo:** DEC-028 dejó pendientes los umbrales biológicos y mantuvo expresamente «FAE Compliance ≥90 %». Esa métrica se calcula sobre «hours within target FAE range», y no existe un rango FAE aprobado: `FARM_BRAIN.md` («no existe umbral o ciclo aprobado para shiitake») y `05_equipment/environmental_control.md` («No añadir ciclos de FAE o HR hasta aprobar la especificación del lote»). Mientras tanto la métrica no se puede calcular. «Knowledge Growth» apunta a `09_research/literature_database.md`, que registra literatura y no aprendizaje de ciclo.
- **Opciones para FAE:**
  - (a) Mantener ≥90 % y anotar «sin rango aprobado; no se calcula hasta la especificación del lote».
  - (b) Tratarlo como los umbrales biológicos: «Pending».
- **Propuesta para Knowledge Growth:** que apunte a `LESSONS_LEARNED.md` y a los registros de lote.

### A8. Vocabulario de `status` y residuos de redacción

- **Hallazgo 1:** el CANON y los estándares usan `status: canonical`, que el esquema de `INDEX.yaml` no incluye (`draft/active/deprecated/superseded`). DOC-0151 y DEC-032 lo dejaron anotado sin decidir.
  - **Opciones:** (a) añadir `canonical` al vocabulario, para documentos de los niveles 1–2; (b) usar `active` y llevar la autoridad solo en el campo `authority`.
- **Hallazgo 2:** §5 dice «Agar technique is developed under SAB discipline in Phase 1», aunque DEC-024 renombró las fases de laboratorio a niveles.
  - **Propuesta (corrección verificable):** «Level 1».

## 4. Fuera del CANON, para la misma sesión

- **DEC-025** (controlador AC Infinity 69 Pro): aprobada el 2026-12-01 con las mejoras de DOC-0156; ya no es punto de la sesión. Afecta a `05_equipment/environmental_control.md` y a la redacción de los estándares, que hoy no pueden citarla como vigente.
- **Lote 1:** varios criterios de revisión dependen de él (DEC-013, DEC-019, DEC-023, y los umbrales de §13 de DEC-028). Conviene llegar con su estado actualizado.

## 5. Datos que hay que tener listos

| Dato | Fuente | Para |
|---|---|---|
| Estado del lote 1 (spawn recibido, inoculación, ciclo del 1941X) | Setas OS; `CURRENT_OPERATIONS.md` | A4, §2, DEC-013/019/023 |
| Fecha de actualización de `CURRENT_OPERATIONS.md` | El propio archivo | A4 |
| Avance de las Fases 0–1C y de la caseta compacta | `04_facility/master_blueprint.md`, `caseta_compacta_*.md` | A5 |
| Resultado de `python3 scripts/quality/check_kb_sync.py` | Repositorio | DEC-026 |
| Secciones «Piloto en Tenjo» nuevas, con fecha de revisión | `grep -rn "Piloto en Tenjo" knowledge_base/` | DEC-026 |

## 6. Salida esperada

Si se aprueban las propuestas:
- Una decisión con CANON v1.7 que cubra A1, A3, A4, A6, A7, A8 (residuo de §5) y A5 en su forma (b).
- Una segunda decisión para A2 si se elige (b), porque cambia `REPOSITORY_MAP.md` además del CANON.
- La desviación §16.1 de A5 si se elige (a).
- Una decisión sobre el vocabulario de `status` (A8), que cambia el esquema de `INDEX.yaml`.
- La próxima fecha de revisión programada del CANON.
