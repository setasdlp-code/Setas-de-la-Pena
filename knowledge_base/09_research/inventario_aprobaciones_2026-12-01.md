---
title: "Inventario de aprobaciones pendientes de la KB — 2026-12-01"
document_id: DOC-0158
category: research
load_priority: on_request
last_reviewed: 2026-12-01
status: active
authority: advisory_research
confidence: high
related_documents:
  - ../DECISIONS.md
  - ../CURRENT_OPERATIONS.md
  - ../FARM_BRAIN.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - auditoria_dec025_controlador_69pro_2026-12-01.md
  - canon_v1_7_propuesta_2026-12-29.md
---

# Inventario de aprobaciones pendientes — 2026-12-01

El propietario pidió auditar y aprobar todo lo pendiente de aprobación en la KB. Este registro lista cada elemento encontrado y su resultado. Las aprobaciones son del propietario (Sebastián), 2026-12-01. Las elecciones entre alternativas en conflicto las hizo él mismo.

## Aprobado

| Elemento | Resultado | Registro |
|---|---|---|
| DEC-025, Controller 69 Pro para H4 y T7 | Activa, con las mejoras M1–M8; el controlador no gobierna equipos con bloques hasta cumplir M1, M2 y las pruebas 1–6. Respaldo manual en borrador en `05_equipment/environmental_control.md` | DEC-025, DEC-006 (enmienda), DOC-0156 |
| Definición del lote 1 | Piloto de 30 bloques de 2,0 kg, receta DOC-0127 y 10 % de spawn. El microlote de 4 bolsas no es el lote 1 | DEC-033 |
| DOC-0122, especificación ambiental del lote 1 | Versión 2 aprobada: aire a 22 °C con histéresis de 0,5 °C (parámetro piloto, revisión antes del 2027-03-01), formulación y dosis | `lote1_shiitake_especificacion_ambiental.md` |
| DOC-0123, protocolo del piloto de incubación | Aprobado; compuerta 10 aprobada en lo documental, compilación pendiente de banco | `piloto_shiitake_incubacion_protocolo.md` |
| DOC-0127, receta | Aprobada como formulación del lote 1; sin validar en Tenjo | `shiitake_pellets_microlote_receta_v1.md` |
| DOC-0128, SOP de preparación | Aprobado como procedimiento del lote 1, con cantidades recalculadas para 2,0 kg | `shiitake_microlote_pellets_sop_v1.md` |
| Asignación de sensores a tres módulos | Aprobada como plan; instalación y calificación pendientes | `05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md` |
| Base de diseño de la marranera | Aprobada como base de diseño; no autoriza obra, compra ni capacidad | `04_facility/marranera_medium_scale_design_basis.md` |
| Microensayo con retamo espinoso (DOC-0129 §5, SH11/HE09) | Aprobado en versión reducida: el material son 2 bolsas de 2 kg de pellets de retamo del propietario. Placas; luego 3 bolsas de 2,0 kg de T0, T1 y T2, y de T3 y T4 si salen bien. Condiciones: identidad del material registrada, sustrato agotado retenido en el predio, registro en `experiment-model`; las bolsas esperan el ciclo validado de 2,0 kg del 1941X | `retamo_espinoso_shiitake_2026-10-31.md` §5 |
| «Regla de paso» de selección de inóculo | Ya vigente por DEC-021; corregido el rótulo «propuesta, sin aprobar» | `auditoria_seleccion_inoculo_shiitake_2026-11-03.md` |

## No aprobado: requiere evidencia que no existe

Aprobar estos puntos sin datos sería declarar una medición que no se hizo (AGENTS.md: no inventar mediciones ni resultados). Se aprueban solos cuando llega la evidencia.

| Elemento | Qué falta |
|---|---|
| Matriz Go / No-Go del 1941X (G1–G5) | Registros del comisionamiento declarado el 2026-12-01: ciclo validado, temperatura de producto, indicadores, resultados A/B y C (`CURRENT_OPERATIONS.md`) |
| Restricción de bloques suplementados (`FARM_BRAIN.md`) | La misma evidencia de G1–G5 |
| Gate de compra de incubación (`FARM_BRAIN.md`, DEC-015) | Tres muestras aprobadas, torre cargada, fluencia a 30 días o un ciclo, mapa térmico/CO₂, limpieza, seguridad eléctrica |
| Umbrales biológicos de CANON §13 y `metadata/kpis.yaml` | Ciclos piloto trazables (DEC-028) |
| Compilación y grabación del firmware de la incubadora | Ejecutar P2–P3 del protocolo de banco con `-s setpoint_c 22.0 -s histeresis_c 0.5` |

## No aprobado: fuera del piloto o con bloqueo externo

| Elemento | Motivo |
|---|---|
| Propuestas experimentales de investigación (luz azul SH16, sustitución SH17, jerky AB17–AB19) | Posteriores al lote 1 por diseño; quedan en `unresolved_questions.md` |

## Programado

| Elemento | Estado |
|---|---|
| CANON v1.7 (DOC-0157) | Texto completo listo; se decide en la revisión del 2026-12-29 o antes si el propietario lo indica |
