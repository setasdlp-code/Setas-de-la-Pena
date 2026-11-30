---
title: "Revisión de los estándares de 00_project — 2026-11-28"
document_id: DOC-0152
category: research
load_priority: on_request
last_reviewed: 2026-11-30
status: draft
authority: advisory_research
confidence: high
related_documents:
  - auditoria_kb_y_vacios_2026-11-28.md
  - ../00_project/ARCHITECTURE_STATUS.md
  - ../00_project/ROADMAP.md
  - ../00_project/CROSS_REFERENCE_STANDARD.md
  - ../00_project/EDITORIAL_GUIDELINES.md
  - ../00_project/KNOWLEDGE_ARCHITECTURE.md
  - ../00_project/IDENTIFIER_STANDARD.md
  - ../00_project/SYSTEM_FLOW.md
  - ../SETAS_DE_LA_PENA_CANON.md
  - ../DECISIONS.md
---

> Informe de revisión. No modifica ningún estándar. Los siete documentos son arquitectónicos o de gobierno (`knowledge_base/AGENTS.md`, «Architectural»): cambiarlos requiere autorización explícita y una entrada en `DECISIONS.md`. La revisión programada del CANON del 2026-12-29 (DEC-024, DEC-026) es la ocasión natural para aplicar las propuestas.

# Revisión de los estándares de `00_project/` — 2026-11-28

Alcance: `ARCHITECTURE_STATUS.md`, `ROADMAP.md`, `CROSS_REFERENCE_STANDARD.md`, `EDITORIAL_GUIDELINES.md`, `KNOWLEDGE_ARCHITECTURE.md`, `IDENTIFIER_STANDARD.md` y `SYSTEM_FLOW.md`, contrastados con CANON v1.4, DEC-011 a DEC-027, los dos `AGENTS.md` y el estado del repositorio en `eded84d`.

## 0. Corrección de criterio de DOC-0151

DOC-0151 §A2.7 marcó estos documentos como vencidos por superar 90 días sin revisión. Ese umbral no es del proyecto: los 90 días rigen para parámetros piloto. `ARCHITECTURE_STATUS.md` fija una revisión arquitectónica cada 6–12 meses, y `EDITORIAL_GUIDELINES.md` §13 no asigna ciclo a los estándares de gobierno. Por calendario, ninguno está vencido. Lo que sí obliga a revisarlos es la regla de §13: revisar «inmediatamente» cuando cambian decisiones arquitectónicas. DEC-011, DEC-024, DEC-026 y DEC-027 cambiaron la arquitectura después de su última revisión.

## 1. Resumen

| Documento | Última revisión | Estado | Problema principal |
|---|---|---|---|
| `ARCHITECTURE_STATUS.md` | 2026-07-09 | **Desactualizado** | Declara `INDEX.yaml` y la capa de recuperación en «Schema-Stage»; omite los dos `AGENTS.md` y `INDEX_GENERATION_SPEC.md`; asigna autoridad «Agent Behavior» a `AI_AGENT_PROTOCOL.md`, que DEC-026 dejó como referencia |
| `ROADMAP.md` | 2026-07-09 | **Desactualizado** | Fase 2 «en progreso»; la población completa de `INDEX.yaml` figura como fase futura y deuda abierta, y ya está hecha (DEC-027) |
| `CROSS_REFERENCE_STANDARD.md` | 2026-07-09 | Parcial | §4 da por no poblado `INDEX.yaml`; §3 no define la base de rutas en `related_documents`; contradice a `EDITORIAL_GUIDELINES.md` §5.4 sobre `[[...]]` |
| `EDITORIAL_GUIDELINES.md` | 2026-08-13 | Parcial (aviso DEC-026 presente) | §5.2 omite `status` y `confidence` como obligatorios; §5.4 propone `[[...]]`; §13 usa «BE <80 %» como disparador sin umbral aprobado |
| `KNOWLEDGE_ARCHITECTURE.md` | 2026-08-13 | Parcial | «Operations Directory» describe `operations/` como plan pendiente del primer lote; no menciona Setas OS, que ya guarda fichas de lote y eventos |
| `IDENTIFIER_STANDARD.md` | 2026-07-07 | **Incumplido en la práctica** | §11.6 invalida prefijos no registrados; hay al menos 30 prefijos de `document_id` sin registrar |
| `SYSTEM_FLOW.md` | 2026-07-09 | Parcial | No incluye Setas OS ni Home Assistant en el flujo de información; la cadena de trazabilidad no contempla spawn comercial sin cultivo madre (DEC-019) |

## 2. Hallazgos por documento

### 2.1 `ARCHITECTURE_STATUS.md` (ARCH-STATUS-001)

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| AS-1 | «AI Retrieval Layer: Schema-Stage» e «INDEX.yaml … schema and representative examples only». | `INDEX.yaml` cabecera: 164 entradas al 2026-11-19; DEC-027: generador en sitio y `--check` en CI (`scripts/quality/run.sh`). | Pasar a «Operational — catálogo híbrido (DEC-027)». |
| AS-2 | La tabla de arquitectura no lista `AGENTS.md`, `knowledge_base/AGENTS.md` ni `INDEX_GENERATION_SPEC.md`. | DEC-026 los hace reglas operativas de agentes; DEC-027 versiona la especificación. | Añadirlos con su autoridad. |
| AS-3 | `AI_AGENT_PROTOCOL.md` con autoridad «Agent Behavior»; `EDITORIAL_GUIDELINES.md` «Editorial». | DEC-026: ambos son material de referencia, subordinados a los `AGENTS.md`. | Marcar «Reference (DEC-026)». |
| AS-4 | Porcentajes «100 %» en arquitectura, gobierno, navegación y comportamiento de agentes. | DEC-024, DEC-026 y DEC-027 corrigieron gobierno después; la auditoría DOC-0151 halló 45 rutas de referencia no relativas al documento y 9 enlaces rotos. | Retirar los porcentajes o reemplazarlos por estado y fecha; son afirmaciones sin medición (regla de evidencia). |
| AS-5 | «Applied precedent» solo cita Fase 2 (DEC-010). | DEC-011, DEC-024, DEC-026 y DEC-027 son cambios arquitectónicos posteriores. | Lista corta de precedentes con su criterio. |

### 2.2 `ROADMAP.md` (ROADMAP-001)

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| RM-1 | Fase 2 «(in progress)»; línea base «DEC-001 through DEC-010». | `DECISIONS.md` llega a DEC-027. | Cerrar Fase 2 y registrar la fase de gobierno de nov. 2026 (DEC-024, DEC-026, DEC-027). |
| RM-2 | «Full `INDEX.yaml` population» como fase futura y deuda «`INDEX.yaml` is schema-only». | DEC-027, `scripts/generate_index.py`, CI. | Mover a hitos completados. |
| RM-3 | Deuda «`README_MCP.md` informal precedence language» sigue abierta. | `README_MCP.md:66` conserva «el orden de autoridad es:». | Mantener abierta; sigue siendo cierta. |
| RM-4 | Deudas «DEC-NNN de 3 dígitos» y «ID de lote con fecha/especie». | `DECISIONS.md` usa DEC-0NN; `06_operations/batch_tracking.md:48-50` usa `2026-09-LE-001`. | Siguen abiertas; ver IS-1/IS-2. |
| RM-5 | Deuda nueva no registrada: la precedencia tiene tres textos. | CANON §14.1 (lista de gobierno sin los `AGENTS.md`), `AGENTS.md` §6 y DEC-026 (los `AGENTS.md` prevalecen sobre dos documentos que CANON pone en el nivel 2). | Registrar como deuda; ver §3. |
| RM-6 | Deuda nueva: dos convenciones de ruta en `related_documents`. | DOC-0151 A2.1 normalizó 45 rutas a relativas al documento; `generate_index.py` acepta también rutas desde `knowledge_base/`. | Fijar la convención en `CROSS_REFERENCE_STANDARD.md` (XR-2). |

### 2.3 `CROSS_REFERENCE_STANDARD.md` (XREF-001)

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| XR-1 | §4 y §6 se escribieron para un `INDEX.yaml` no poblado y dicen que la auditoría de referencias es trabajo futuro. | DEC-027: catálogo poblado; el generador sincroniza `related_documents` desde el frontmatter. | Actualizar §4: el frontmatter manda en `related_documents`; `INDEX.yaml` lo refleja; CI detecta referencias que no resuelven. |
| XR-2 | §3 no define la base de las rutas en el frontmatter ni admite enlaces Markdown `[texto](ruta)`, que son la forma dominante en la KB actual. | Uso real en `unresolved_questions.md`, `FARM_BRAIN.md`, informes de `09_research/`. | Permitir enlaces Markdown relativos al documento; rutas de `related_documents` relativas al documento. |
| XR-3 | §3 prohíbe introducir `[[...]]`; `EDITORIAL_GUIDELINES.md` §5.4 lo propone como sintaxis válida. | Ningún documento fuera de `00_project/` usa `[[...]]`. | Retirar `[[...]]` de §5.4 de EDITORIAL. |

### 2.4 `EDITORIAL_GUIDELINES.md` (GOV-001)

El aviso DEC-026 al inicio ya subordina este documento a los `AGENTS.md`; los hallazgos son contradicciones residuales.

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| EG-1 | §5.2 exige `title`, `document_id`, `category`, `load_priority` y `last_reviewed`; no exige `status` ni `confidence`. | El esquema de `INDEX.yaml` declara ambos `required: true`; DOC-0151 añadió `status` a 75 documentos. | Alinear §5.2 con el esquema. |
| EG-2 | §5.4 propone `[[document_name]]`. | XR-3. | Retirar. |
| EG-3 | §13 usa «BE <80 %» como disparador de revisión de SOP. | No hay BE aprobada por especie; `06_operations/production_schedule.md` propone umbrales distintos por especie, y Ganoderma ~12 %. El 80 % proviene de CANON §13. | Remitir al umbral por especie cuando exista; hasta entonces, a CANON §13 sin repetir la cifra. |
| EG-4 | §5.1 y §5.7 mandan registrar cambios estructurales en `FARM_BRAIN.md`. | DEC-024 movió el registro de decisiones a `DECISIONS.md`; los cambios documentales van a `CHANGELOG.md`. | Cambiar el destino a `CHANGELOG.md`. |
| EG-5 | §5.7 define cinco clases de cambio distintas de las ocho de `knowledge_base/AGENTS.md`. | DEC-026. | Remitir a la tabla de `knowledge_base/AGENTS.md`. |

### 2.5 `KNOWLEDGE_ARCHITECTURE.md` (ARCH-KA-001)

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| KA-1 | «Operations Directory: PLANNED», diferido al primer lote. | Setas OS ya genera fichas de lote (`field-os-simulador/setas-os/batch-sheet.js`) y captura peso por grado de cada cosecha (`09_research/unresolved_questions.md`, «Criterios de calidad por cosecha»). El propio documento prevé que «future databases… may replace these records». | Declarar que el Sistema 2 se instancia en Setas OS, no en una carpeta, o decidirlo formalmente. Requiere decisión: cambia dónde vive la evidencia primaria. |
| KA-2 | La lista de contenido de la KB no menciona las reglas de agentes. | DEC-026. | Añadir. |

### 2.6 `IDENTIFIER_STANDARD.md`

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| IS-1 | §4 exige `PREFIX-XXXX` de cuatro dígitos y §11.6 invalida prefijos no registrados. En uso hay 111 `DOC-NNNN` conformes y al menos 30 formatos de `document_id` no registrados (`ARCH-STATUS-001`, `ROADMAP-001`, `XREF-001`, `GOV-001`, `SYS-001`, `TMP-001`, `RSRCH-STER-…`, `BIB-…`, `RES-…`, «pendiente»). También `ARK-NNN` (84 menciones) y `OAP-0001` sin registrar. | `grep document_id` sobre la KB; registro §5. | Dos caminos: registrar los prefijos de documentos existentes como heredados (`deprecated` para nuevos usos) y exigir `DOC-` a partir de ahora, o renumerar. El primero no rompe referencias. Registrar `ARK` y `OAP`. |
| IS-2 | Los lotes `2026-09-LE-001` codifican fecha y especie, contra §11.4. | `batch_tracking.md:48-50`. | Ya es deuda en ROADMAP. Antes del lote 1 conviene decidir: o se adopta `BT-NNNN` con fecha y especie en el registro, o se registra una excepción. Después del lote 1, la regla de no reasignación lo vuelve permanente. |
| IS-3 | `DEC-NNN` de tres dígitos frente a cuatro del estándar; §7.1 muestra `DEC-0007`. | `DECISIONS.md`. | Registrar `DEC` como excepción de tres dígitos; renumerar 27 decisiones rompería referencias. |

### 2.7 `SYSTEM_FLOW.md` (SYS-001)

| # | Hallazgo | Evidencia | Propuesta |
|---|---|---|---|
| SF-1 | §7 (flujo de información) no incluye Setas OS ni Home Assistant/ESPHome, que hoy capturan lotes, inventario, eventos y telemetría. | DEC-001 (DEC-025 sigue propuesta), `SETAS_OS_CANONICAL.md`. | Añadir ambos nodos entre «Sensors/Operators» y «Batch Tracking». |
| SF-2 | §9 parte de «Original tissue → Master culture»; el lote 1 usa spawn comercial de cepa no identificada. | DEC-019, DEC-021. | Admitir como origen «spawn adquirido (proveedor, lote)» y marcarlo como ruptura de trazabilidad aceptada. |
| SF-3 | Las referencias a CANON (§6, §7, §12, §13, §15, §16, §19) siguen resolviendo en v1.4. | CANON v1.4. | Sin cambios. |

## 3. Hallazgo transversal: precedencia

CANON §14.1 pone en el nivel 2 a `EDITORIAL_GUIDELINES.md`, `SYSTEM_FLOW.md`, `AI_AGENT_PROTOCOL.md`, `KNOWLEDGE_ARCHITECTURE.md`, `IDENTIFIER_STANDARD.md`, `REPOSITORY_MAP.md` y `README_MCP.md`, todos por encima de `DECISIONS.md`. DEC-026 subordina dos de ellos a los `AGENTS.md`, que no figuran en CANON §14.1. `AGENTS.md` §6 da su propio orden («Knowledge Base CANON → main → tarea → AGENTS.md → CLAUDE.md»). Resultado: un agente que siga CANON §14.1 al pie de la letra pondría `AI_AGENT_PROTOCOL.md` por encima de `knowledge_base/AGENTS.md`, en contra de DEC-026. DEC-026 dice que no cambia el CANON, así que la contradicción quedó sin resolver.

Propuesta para la revisión del 2026-12-29: añadir los dos `AGENTS.md` a CANON §14.1 nivel 2 por encima de los documentos de referencia, o mover la membresía de niveles a `REPOSITORY_MAP.md` como ya propone ROADMAP («CANON §14.1 tier-membership decoupling»).

## 4. Aplicado el 2026-11-28

Con autorización del propietario: IS-2 por DEC-030, y §3, AS-1 a AS-3, RM-1, RM-2 y XR-1 por DEC-031 (CANON v1.6). RM-3 lo cerró en paralelo DEC-028 (`README_MCP.md` sin precedencia propia). RM-4 queda cerrado en su parte de lotes.

2026-11-30, con autorización del propietario: AS-4, AS-5, RM-5, RM-6, XR-2, XR-3, EG-1 a EG-5, KA-1, KA-2, IS-1, IS-3, SF-1 y SF-2 por DEC-032. RM-4 queda cerrado entero (formato `DEC-NNN` registrado como excepción). No queda ningún hallazgo abierto de este informe; la redacción de CANON §14.2 punto 3 sobre registros de lote y el desacople de la membresía de niveles de §14.1 pasan a la revisión del CANON del 2026-12-29.

## 5. Prioridad propuesta (original)

1. **Antes del lote 1:** IS-2 (formato de ID de lote). Es el único hallazgo que se vuelve irreversible con datos reales.
2. **Revisión del CANON (2026-12-29):** §3 (precedencia), AS-1 a AS-3, RM-1, RM-2 y XR-1. Son correcciones de hechos verificables contra DEC-026/DEC-027.
3. **Después:** IS-1, IS-3, KA-1, SF-1, SF-2 y EG-1 a EG-5.
