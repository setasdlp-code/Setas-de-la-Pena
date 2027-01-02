---
title: Registro de Decisiones — Setas de la Peña
document_id: DOC-0048
category: meta
load_priority: selective
last_reviewed: 2027-01-01
status: active
---

# DECISIONS

Registro estructurado de decisiones operacionales, de ingeniería y de negocio que afectan el diseño del sistema. Cada decisión sigue el proceso definido en `SETAS_DE_LA_PENA_CANON.md` §16. Las decisiones aquí registradas no se revierten sin seguir el mismo proceso.

**Formato:** Cada decisión incluye contexto, alternativas evaluadas, decisión tomada, justificación y criterio de revisión.

---

## DEC-001 — Arquitectura de Automatización: ESP32 + ESPHome + Home Assistant

**Fecha:** 2026-06-29
**Estado:** Activa
**Área:** Automatización / Infraestructura

**Problema:** Seleccionar plataforma de automatización ambiental para control de T°, HR, CO₂ y FAE en cámaras de cultivo.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Inkbird IBS-TH2 Plus (solo monitoreo) | Costo bajo, simple | Solo lectura — no actúa sobre actuadores |
| AC Infinity controller integrado | Plug-and-play | Cerrado, sin integración HA, limitado a sus dispositivos |
| Arduino + sensores custom | Flexible | Curva de desarrollo alta, sin OTA, no cloud |
| **ESP32 + ESPHome + HA** | Modular, OTA, integración amplia, comunidad activa | Requiere configuración inicial |

**Decisión:** ESP32 + ESPHome + Home Assistant en RPi4.

**Justificación:** Cumple los siete principios de ingeniería en orden de prioridad. No crea lock-in de proveedor. Permite OTA updates sin acceso físico. Integración con múltiples sensores y actuadores. Monitoreo y logging desde cualquier dispositivo. Comunidad y documentación amplia reduce riesgo de mantenimiento.

**Criterio de revisión:** Si ESPHome o HA introduce cambios que rompen compatibilidad con hardware existente, o si surge una alternativa que cumpla los mismos criterios a menor TCO, evaluar migración.

**Documentos afectados:** `05_equipment/environmental_control.md`

---

## DEC-002 — Sensor T/HR Principal: Sensirion SHT3x

**Fecha:** 2026-06-29
**Estado:** Activa, con alcance acotado — ver [DEC-039](#dec-039--enmienda-a-dec-002-el-sht3x-no-es-referencia-primaria-de-hr-en-fructificación-ese-papel-pasa-al-sht45) (aprobada el 2027-01-01). La hoja de datos del SHT3x especifica su exactitud dentro de 20–80 % HR y declara un desplazamiento reversible de +3 % HR tras 60 h por encima de 80 % HR; las cámaras de fructificación operan entre 85 y 95 %. DEC-039 conserva el SHT3x como primario por debajo de 80 % HR y pasa la referencia de HR en fructificación al SHT45, que sí tiene mitigación de creep documentada. Mientras los SHT45 no pasen banco, fructificación sigue midiendo con el SHT3x y el dato se rotula como tomado fuera de su rango recomendado. El criterio de revisión de abajo (±3 %) queda señalado como defectuoso: coincide con el creep que la propia hoja de datos predice.
**Área:** Sensores / Automatización

**Problema:** Seleccionar sensor de temperatura y humedad relativa primario para módulos de producción.

**Alternativas evaluadas:**

| Opción | Precisión HR | Precio | Notas |
|---|---|---|---|
| VIVOSUN H05 integrado | ±30–35% (sesgo medido) | $0 (incluido) | **Descartado** — no confiable |
| Inkbird IBS-TH2 Plus | ±3% | Bajo | Válido como backup — no I²C |
| DHT22 | ±2–5% | Bajo | Reconocido por deriva en humedad alta |
| **SHT3x (Sensirion)** | ±2% | Medio | I²C, IP, compatibilidad ESPHome nativa |
| SHT31-D | ±2% | Medio | Similar al SHT3x — misma familia |

**Decisión:** SHT3x vía sonda AC Infinity como sensor primario. Inkbird como backup de verificación.

**Justificación:** Sensirion es el estándar de referencia en precisión para HR en aplicaciones exigentes. Dirección I²C fija 0x44. Compatible con ESPHome sin librería externa. Protección IP adecuada para ambiente húmedo. La sonda AC Infinity preserva el conector compatible con el ecosistema.

**Criterio de revisión:** Si se mide deriva superior al ±3% respecto al valor de referencia en campo, evaluar recalibración o sustitución.

**Documentos afectados:** `05_equipment/environmental_control.md`, `metadata/equipment.yaml`

---

## DEC-003 — Descarte del Sensor VIVOSUN H05

**Fecha:** 2026-06-29
**Estado:** Activa — **PERMANENTE hasta nueva medición de campo**
**Área:** Sensores

**Problema:** El sensor de HR integrado en el humidificador VIVOSUN H05 reporta lecturas consistentemente superiores al valor real.

**Evidencia:** Comparación cruzada con Inkbird IBS-TH2 Plus (sensor de referencia alternativo) mostró sesgo de +30–35% en lecturas de HR. El H05 reporta 90% cuando la HR real está entre 55–60%.

**Decisión:** El sensor H05 integrado está operacionalmente descartado. El humidificador H05 continúa en uso en modo manual. Su lectura de HR no se usa para ninguna decisión operacional.

**Justificación:** Un sesgo de +30–35% invierte la lógica de control: el operador ajustaría hacia abajo creyendo que HR es alta, cuando en realidad es baja. Esto genera caps resecas y pérdida de producción. El riesgo de usar la lectura supera cualquier conveniencia.

**Criterio de revisión:** Si se adquiere y calibra el H05 contra referencia certificada y se demuestra sesgo <±5%, re-evaluar. No reversar sin medición documentada.

**Documentos afectados:** `FARM_BRAIN.md`, `05_equipment/martha.md`, `metadata/equipment.yaml`

---

## DEC-004 — Especie Prioritaria Fase 1: Pleurotus djamor

**Fecha:** 2026-06-29
**Estado:** Supersedida por DEC-013 (2026-07-14)
**Área:** Producción / Estrategia

**Problema:** Seleccionar especie primaria para producción en Fase 1, considerando las condiciones de Tenjo (2600m, 12–22°C), infraestructura disponible (sin autoclave), y tiempo de ciclo.

**Alternativas evaluadas:**

| Especie | T° Fruiting | Sustrato | Ciclo | Autoclave | Riesgo |
|---|---|---|---|---|---|
| P. ostreatus | 10–21°C | Paja | 35–50d | No | Bajo |
| **P. djamor** | 20–30°C | Paja | 28–40d | No | Bajo |
| H. erinaceus | 18–24°C | Master's Mix | 60–90d | Sí | Alto |
| L. edodes | 10–16°C | Serrín supl. | 90–150d | Sí | Alto |

**Decisión:** P. djamor como especie #1. P. ostreatus como alternativa de validación si temperatura en Tenjo resulta insuficiente para djamor.

**Justificación:** Ciclo corto (7–10 días desde pins), alta tolerancia a CO₂, no requiere autoclave, BE de 80–130% en paja de trigo. Adaptación tropical permite operar sin calefacción en épocas cálidas. Precio premium en mercado gourmet colombiano.

**Riesgo conocido:** T° nocturna en Tenjo puede bajar de 18°C en invierno andino — monitorear con Inkbird. Si T° nocturna <18°C sostenida, introducir calefactor PTC.

**Criterio de revisión:** Si BE promedio de tres lotes consecutivos es <70%, o si temperatura ambiente impide alcanzar 20°C sin calefacción activa, re-evaluar introducir P. ostreatus primero.

**Documentos afectados:** `FARM_BRAIN.md`, `01_species/pleurotus_djamor.md`, `metadata/species.yaml`

---

## DEC-005 — Sustrato Inicial: Paja de Trigo Pasteurizada

**Fecha:** 2026-06-29
**Estado:** Supersedida para Fase 1 por DEC-013 (2026-07-14); permanece como referencia para una futura línea de Pleurotus
**Área:** Producción / Sustratos

**Problema:** Seleccionar sustrato para Fase 1 dado que no existe autoclave y el insumo debe ser localmente disponible.

**Decisión:** 100% paja de trigo pasteurizada + 1–2% yeso (CaSO₄·2H₂O), spawn al 15% del peso seco.

**Justificación:** Pasteurización no requiere autoclave. Paja de trigo disponible en Sabana de Bogotá. BE de 80–130% con P. djamor documentada en literatura Tier 1. Eucalipto explícitamente excluido — inhibidor comprobado.

**Criterio de revisión:** Tras tres lotes, comparar BE real con proyección. Si BE <70%, investigar calidad de paja local como causa antes de cambiar sustrato.

**Documentos afectados:** `02_substrates/substrate_library.md`, `02_substrates/pasteurization.md`

---

## DEC-006 — Control FAE: Relay ESP32, No Timer Mecánico

**Fecha:** 2026-06-29
**Estado:** Activa
**Área:** Automatización / FAE

**Problema:** Seleccionar mecanismo de control del ciclo FAE (Fresh Air Exchange) para módulos de fructificación.

**Alternativas evaluadas:**

| Opción | Precisión ciclo | Monitoreo | Fallo seguro |
|---|---|---|---|
| Timer mecánico analógico | ±2–5 min | No | No — si falla, no hay alerta |
| Timer digital | ±1 min | No | No |
| **Relay ESP32 + HA** | <1 seg | Sí — log continuo | Sí — alerta en HA |

**Decisión:** Relay controlado por ESP32 via ESPHome, con ciclo configurado en HA. Timer mecánico explícitamente descartado como backup o solución provisional.

**Justificación:** El FAE insuficiente o no trazable puede comprometer la morfología y el rendimiento de cualquier lote. Para shiitake, el control debe ajustarse por CO₂ medido, etapa y respuesta de la cepa, sin heredar ciclos fijos de Pleurotus. El relay ESP32 genera log de cada ciclo ON/OFF, permite ajuste remoto y emite alerta si el control se interrumpe.

**Criterio de revisión:** Si el relay falla más de una vez por mes, revisar calidad del hardware o introducir relay redundante.

**Documentos afectados:** `FARM_BRAIN.md`, `05_equipment/environmental_control.md`


**Enmienda provisional (2026-12-01):** DEC-025, aprobada el 2026-12-01, enmienda esta decisión para CLOUDLAB 844: el H4 se gobierna con un Controller 69 Pro y su nivel lo fija el operario a la vista del CO₂ medido por el ESP32, una vez cumplidas las condiciones de DEC-025. Fuera de ese alcance, esta decisión rige sin cambios.
---

## DEC-007 — Convención de Registro de Fuentes: Esquema Único (no SRC-)

**Fecha:** 2026-07-04
**Estado:** Activa
**Área:** Arquitectura de conocimiento / Meta

**Problema:** Al curar la guía IMiBio 2019 se creó un registro `SRC-0004.md` en una carpeta nueva `11_sources/`, introduciendo un segundo esquema de IDs en paralelo al catálogo existente (`paper_/book_/web_`) de `09_research/literature_index.md`. Había que decidir la convención única de registro de fuentes.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A — Consolidar en `paper_/book_/web_/guide_` (índice existente) | Un solo índice, sin carpeta nueva, mínima superficie | Registros menos detallados por fuente |
| B — Adoptar `SRC-####` global + `11_sources/` | Registro rico por fuente, esquema unificado | Requiere migrar catálogo existente; más estructura |
| C — Mantener ambos con regla explícita | Índice ligero + registro detallado | Dos esquemas que mantener sincronizados |

**Decisión:** Opción A. La convención `SRC-####` y la carpeta `11_sources/` quedan descartadas. Las fuentes se catalogan bajo el esquema único `paper_/book_/web_/guide_` en `09_research/literature_index.md`, con cita APA en `references/bibliography.md`. La guía IMiBio se registró como `guide_001`.

**Justificación:** P-02 (simplicidad sobre sofisticación) y CANON §Documentación: dos esquemas de IDs para el mismo tipo de objeto crean pasivo de mantenimiento y riesgo de desincronización. El volumen actual de fuentes no justifica registros por-archivo. Se prefirió mejorar el índice existente sobre crear una jerarquía nueva.

**Criterio de revisión:** Si el ritmo de curaduría exige registros extensos por fuente de forma recurrente (metadatos, auditoría de dominios, cross-refs por cada fuente), re-evaluar la opción C con una regla de sincronización documentada.

**Limpieza completada (2026-07-08):** la carpeta `knowledge_base/11_sources/` (incluido el tombstone `SRC-0004.md`) fue eliminada con `git rm` — su contenido permanece recuperable en la historia de git. La línea correspondiente se retiró de `REPOSITORY_MAP.md`. Ver `CHANGELOG.md` 2026-07-08.

**Nota — alias `SRC-####` en documentos de dominio:** los alias históricos `paper_006` / `ref_alt_001` aún aparecen junto a `paper_006` / `book_005` en archivos de especies, sustratos, `bibliography.md` y metadata. Su retiro se difiere a la fase de unificación de identificadores (Fase 2 del plan de migración) para no tocar convenciones de identificadores en esta fase. No son rutas rotas; son referencias cruzadas de literatura.

**Documentos afectados:** `09_research/literature_index.md`, `references/bibliography.md`, `knowledge_base/11_sources/` (eliminada)

---

## DEC-008 — Reconciliación de Arquitectura: la documentación de gobernanza refleja el filesystem real

**Fecha:** 2026-07-08
**Estado:** Activa
**Área:** Arquitectura de conocimiento / Meta

**Problema:** La auditoría de onboarding detectó dos arquitecturas paralelas no reconciliadas. La capa de gobernanza en inglés (`00_project/REPOSITORY_MAP.md`, `AI_AGENT_PROTOCOL.md`, `KNOWLEDGE_ARCHITECTURE.md`, `SYSTEM_FLOW.md`) describe una estructura de carpetas idealizada que **no existe** (`05_laboratory/`, `10_living/`, un árbol `operations/` de nivel superior), mientras que el filesystem real y todos los documentos de dominio usan `05_equipment/`, documentos vivos en la raíz de `knowledge_base/`, `10_ai_workflows/` y `11_sources/`. Un agente que siga el `REPOSITORY_MAP` canónico no encuentra los documentos vivos centrales y puede aplicar un orden de precedencia incorrecto.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A — Mover el filesystem para que coincida con la gobernanza (`05_equipment`→`05_laboratory`, vivos→`10_living/`, crear `operations/`) | Alinea con el diseño idealizado en inglés | Invierte decenas de cross-references que ya son correctos; mueve muchos archivos; riesgo alto para historia y enlaces |
| B — Corregir los documentos de gobernanza para reflejar el filesystem real | Mínimos movimientos de archivos; mínimas referencias rotas; preserva historia; solo cambian ~3–4 archivos de navegación (los menos referenciados) | La estructura idealizada en inglés se descarta como aspiracional |

**Decisión:** Opción B. **Los documentos de gobernanza y navegación deben reflejar el filesystem real, no una estructura aspiracional.** Cuando un documento de gobernanza y el filesystem discrepen sobre una ruta o nombre de carpeta, el filesystem es la verdad y el documento de gobernanza se corrige.

**Justificación:** P-02 (simplicidad sobre sofisticación) y P-04 (documentación como infraestructura): un mapa de navegación que apunta a carpetas inexistentes es un pasivo, no un activo. La opción B satisface simultáneamente cuatro restricciones de migración: minimiza movimientos de archivos, minimiza referencias rotas, preserva la historia de git (ediciones en sitio, no movimientos) y prioriza la mantenibilidad al concentrar el cambio en la capa de navegación. La capa `05_laboratory/`/`10_living/`/`operations/` era aspiracional y nunca se instanció; adoptarla ahora requeriría reescribir la estructura funcional del repositorio.

**Alcance de esta decisión (Fase 1):** correcciones de rutas en `REPOSITORY_MAP.md`, `AI_AGENT_PROTOCOL.md`, `KNOWLEDGE_ARCHITECTURE.md`, `SYSTEM_FLOW.md` y `EDITORIAL_GUIDELINES.md`. No se renombran ni mueven carpetas. No se cambian parámetros de cultivo ni convenciones de identificadores.

**Nota sobre el sistema "Operations" (System 2):** El árbol `operations/` descrito en `KNOWLEDGE_ARCHITECTURE.md` y `SYSTEM_FLOW.md` queda marcado como **planificado, aún no instanciado**. Su instanciación se difiere hasta el primer lote de producción (ver plan de migración, Fase 3). Hasta entonces, las plantillas de registro operacional viven en `06_operations/` (`daily_operational_review_template.md`, `daily_ai_review.md`).

**Criterio de revisión:** Si en el futuro se decide adoptar formalmente la estructura idealizada (p. ej. una carpeta `operations/` real o un `05_laboratory/` dedicado), esta decisión se revisa mediante el proceso de CANON §16 y las carpetas se mueven con `git mv` para preservar historia.

**Documentos afectados:** `00_project/REPOSITORY_MAP.md`, `00_project/KNOWLEDGE_ARCHITECTURE.md`, `00_project/SYSTEM_FLOW.md`, `00_project/EDITORIAL_GUIDELINES.md`

**Nota de corrección (2026-07-09):** `00_project/AI_AGENT_PROTOCOL.md` no requirió corrección de rutas bajo el alcance de esta decisión — su §4/§6 no contenían referencias de ruta rotas. El documento sí fue corregido posteriormente, pero por un motivo distinto (jerarquía de precedencia, no rutas) bajo DEC-009.

---

## DEC-009 — Jerarquía de Precedencia Canónica: modelo de dos ejes (Autoridad Normativa vs. Estado Operacional)

**Fecha:** 2026-07-08
**Estado:** Activa
**Área:** Arquitectura de conocimiento / Meta

**Problema:** `SETAS_DE_LA_PENA_CANON.md` §14, `AI_AGENT_PROTOCOL.md` §6 y `EDITORIAL_GUIDELINES.md` §4 definían tres órdenes de precedencia distintos y mutuamente contradictorios. La discrepancia sustantiva: `AI_AGENT_PROTOCOL` colocaba `DECISIONS.md` por encima del CANON (rango 1), mientras que el CANON y su propia política de revisión (§16, §21) sostienen que una decisión no puede anular un principio de gobernanza — una decisión opera dentro de los principios, no por encima de ellos. Además, el CANON no incluía `DECISIONS.md` en su lista, y ninguno de los tres distinguía entre "qué documento tiene razón en un conflicto" (autoridad normativa) y "qué está pasando ahora mismo" (estado operacional) — dos preguntas distintas que los documentos mezclaban en una sola lista lineal.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A — Mantener las tres listas y remendar solo las contradicciones obvias | Cambio mínimo | No resuelve la mezcla conceptual autoridad/estado; deja la puerta abierta a nuevas divergencias |
| B — Elegir una de las tres listas existentes como única fuente | Cambio pequeño | Ninguna de las tres modela correctamente la diferencia entre autoridad normativa y estado operacional actual (`FARM_BRAIN.md`/`CURRENT_OPERATIONS.md` no son "menos autoritativos", son "más recientes pero no vinculantes") |
| **C — Modelo de dos ejes: Autoridad Normativa + Estado Operacional, definido una sola vez en CANON §14** | Resuelve la mezcla conceptual; una sola fuente de verdad; los tres documentos que antes restababan la jerarquía ahora la referencian | Requiere editar el CANON (autorización del owner) |

**Decisión:** Opción C. `SETAS_DE_LA_PENA_CANON.md` §14 es la única fuente de verdad para precedencia documental, estructurada en dos ejes independientes:

- **Autoridad Normativa** (§14.1) — determina qué documento prevalece en un conflicto: CANON → Estándares de Gobernanza (`EDITORIAL_GUIDELINES`, `SYSTEM_FLOW`, `AI_AGENT_PROTOCOL`, `KNOWLEDGE_ARCHITECTURE`, `IDENTIFIER_STANDARD`, `REPOSITORY_MAP`, `README_MCP`) → `DECISIONS.md` → Conocimiento Canónico (`01_species/`…`05_equipment/`) → SOPs y Workflows (`06_operations/`, `10_ai_workflows/`) → Lecciones y Registro Histórico (`LESSONS_LEARNED.md`, `CHANGELOG.md`) → Biblioteca de Investigación (`09_research/`, `references/`) → Negocio y Marca (`07_business/`, `08_brand/`) → Archivo/material obsoleto.
- **Estado Operacional** (§14.2) — describe qué está pasando ahora: `CURRENT_OPERATIONS.md` → `FARM_BRAIN.md` → registros de lote → revisiones diarias → exports de sensores. Nunca anula la Autoridad Normativa, sin importar qué tan reciente sea.

`AI_AGENT_PROTOCOL.md` §6, `EDITORIAL_GUIDELINES.md` §4 y `SYSTEM_FLOW.md` §11 se corrigieron para referenciar CANON §14 en lugar de restablecer una jerarquía propia.

**Justificación:** P-02 (simplicidad) y P-04 (documentación como infraestructura): tres listas de precedencia divergentes son un pasivo activo — un agente puede aplicar un orden incorrecto según qué documento cargue primero. Separar autoridad normativa de estado operacional resuelve la confusión de fondo (un documento operacional como `FARM_BRAIN.md` es más *actual* pero nunca más *autoritativo* que el CANON o una SOP vigente) sin necesidad de mantener listas paralelas. Investigación (`09_research/`) informa decisiones pero no las anula sin revisión formal (CANON §16); una lección (`LESSONS_LEARNED.md`) es autoritativa solo tras convertirse en decisión o incorporarse a un documento canónico.

**Criterio de revisión:** Si la operación demuestra que el modelo de dos ejes es insuficiente para un caso real de conflicto, se revisa mediante el proceso de CANON §16.

**Documentos afectados:** `SETAS_DE_LA_PENA_CANON.md` (§14), `00_project/AI_AGENT_PROTOCOL.md` (§6), `00_project/EDITORIAL_GUIDELINES.md` (§4), `00_project/SYSTEM_FLOW.md` (§11)

---

## DEC-010 — Autorización Arquitectónica de Fase 2: Transformación a Sistema de Conocimiento AI-Nativo

**Fecha:** 2026-07-09
**Estado:** Activa
**Área:** Arquitectura de conocimiento / Meta

**Problema:** `ARCHITECTURE_STATUS.md` declara la arquitectura como **Frozen** y establece que "no se deben crear nuevos documentos arquitectónicos a menos que exista una necesidad operacional demostrada que no pueda resolverse dentro de la estructura actual." La Fase 2 propone crear varios documentos nuevos en la capa de gobernanza/arquitectura (`SYSTEM_MAP.md`, `ROADMAP.md`, `CROSS_REFERENCE_STANDARD.md`, `INDEX.yaml`) y extender `AI_AGENT_PROTOCOL.md`. Bajo `EDITORIAL_GUIDELINES.md` §5.7, esto se clasifica como cambio **Arquitectónico**, que requiere decisión formal en `DECISIONS.md` antes de implementarse — el mismo proceso usado para DEC-008 y DEC-009 en Fase 1.

**Evidencia:** El repositorio no tiene actualmente ningún catálogo legible por máquina de sus documentos, ni una especificación unificada de recuperación para agentes de IA. `AI_AGENT_PROTOCOL.md`, `SYSTEM_FLOW.md` y `REPOSITORY_MAP.md` fueron diseñados y estabilizados en Fase 1 para consumo humano y de agentes vía lectura de Markdown; ninguno anticipa un índice estructurado ni relaciones máquina-legibles entre documentos (`depends_on`, `implemented_by`, `supersedes`).

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A — No crear nuevos documentos; forzar el contenido de Fase 2 dentro de archivos existentes (p. ej. anexar el índice máquina-legible dentro de `REPOSITORY_MAP.md`) | Cumple la letra de "Architecture: Frozen" sin excepción | Distorsiona el alcance declarado de los documentos existentes (`REPOSITORY_MAP.md` es explícitamente "navigation layer only... must never become a knowledge document" — un catálogo YAML con relaciones máquina-legibles no es navegación, es un tipo de contenido distinto) |
| **B — Autorizar la expansión bajo el Criterio Arquitectónico #3 de `ARCHITECTURE_STATUS.md`** ("una nueva capacidad no puede representarse en la arquitectura existente sin distorsión") | Evidencia concreta y verificable de que la capacidad (catálogo legible por máquina, especificación de recuperación IA) no existe hoy; preserva el alcance de cada documento existente; sigue el mismo proceso formal que ya validó DEC-008/DEC-009 | Requiere una entrada formal de decisión antes de proceder (fricción menor, intencional) |

**Decisión:** Opción B. Se autoriza la Fase 2 — creación de `00_project/SYSTEM_MAP.md`, `/README.md`, `00_project/ROADMAP.md`, `00_project/CROSS_REFERENCE_STANDARD.md`, `INDEX.yaml`, y una extensión de sección en `AI_AGENT_PROTOCOL.md` — bajo el Criterio Arquitectónico #3 de `ARCHITECTURE_STATUS.md`. Esta autorización es la precondición para cada documento listado; ningún documento de Fase 2 se crea sin esta entrada de decisión precedente.

**Alcance explícito de esta decisión:**
- **Autoriza:** la creación de los cinco artefactos listados arriba, y una actualización de mantenimiento a `ARCHITECTURE_STATUS.md` (tabla de estado y cifras de madurez) al cierre de Fase 2.
- **No autoriza:** cambios a parámetros de cultivo, convenciones de identificadores, movimiento de carpetas, ni reestructuración de documentos de gobernanza existentes más allá de las ediciones puntuales aprobadas (una línea en `EDITORIAL_GUIDELINES.md` §5.4 apuntando a `CROSS_REFERENCE_STANDARD.md`; la nueva sección en `AI_AGENT_PROTOCOL.md`).
- **No autoriza:** modificar el modelo de dos ejes de CANON §14 — permanece intacto salvo que surja un bloqueador de implementación, en cuyo caso se documentaría una decisión separada antes de tocarlo.
- **No autoriza:** poblar `INDEX.yaml` como catálogo completo — solo esquema y ejemplos representativos; la población completa queda pendiente de una fase futura (ver `ROADMAP.md`).

**Justificación:** CANON P-02 (simplicidad) y `ARCHITECTURE_STATUS.md` mismo ("Document count is not a success metric") exigen que cualquier expansión arquitectónica esté justificada por una capacidad ausente, no por preferencia estética. La Fase 2 cumple el Criterio #3 porque el catálogo legible por máquina y la especificación de recuperación de IA son capacidades que genuinamente no existen en ningún documento actual — intentar encajarlas en `REPOSITORY_MAP.md` o `AI_AGENT_PROTOCOL.md` sin extensión formal distorsionaría el alcance declarado de esos documentos (Opción A, descartada).

**Criterio de revisión:** Si la Fase 2 no logra demostrar valor operacional medible (uso real de `INDEX.yaml` o del retrieval spec por agentes de IA) dentro de un ciclo de revisión, se reevalúa si los documentos creados deben archivarse, consolidarse o mantenerse, siguiendo el proceso de CANON §16.

**Documentos afectados:** `ARCHITECTURE_STATUS.md` (evolución de política, actualización diferida al cierre de Fase 2), y todos los documentos de Fase 2 listados arriba.

---

## DEC-011 — Arquitectura de INDEX.yaml: Infraestructura Generada, no Catálogo Mantenido a Mano

**Fecha:** 2026-07-09
**Estado:** Revisada por DEC-027
**Área:** Arquitectura de conocimiento / Meta

**Problema:** DEC-010 autorizó `INDEX.yaml` solo en etapa de esquema, difiriendo explícitamente la población completa a "una fase futura" con su propia decisión CANON §16. La pregunta que quedaba sin resolver no era *cuándo* poblar `INDEX.yaml` a mano, sino *qué es* arquitectónicamente `INDEX.yaml`: ¿un documento editorial que además contiene datos estructurados, o un artefacto generado derivado determinísticamente del repositorio? Son categorías distintas, con modos de fallo distintos, y la gobernanza del repositorio aún no había decidido cuál de las dos es.

**Evidencia:**
- La mayoría del esquema de `INDEX.yaml` ya duplica datos que existen en el origen: `title`, `category`, `confidence`, `supersedes`/`superseded_by` ya son campos de frontmatter en los documentos mismos; `related_documents` ya existe como frontmatter en la mayoría de documentos de dominio hoy.
- Los datos equivalentes a `source_documents` ya existen en línea en la sección "References" de cada documento de dominio, como tags `[paper_001]`/`[book_007]`/`[guide_002]` — una convención ya consistente y parseable, no una que haya que inventar.
- Ningún documento del repositorio tiene hoy `canonical`, `topics`, `keywords`, `depends_on` ni `implemented_by` como frontmatter — existen solo dentro del esquema de `INDEX.yaml`, sin hogar de origen propio.
- No existe herramienta de validación, CI, ni generador en el repositorio hoy — cualquier arquitectura de generación es infraestructura nueva, no una conexión a algo que ya funciona.
- `IDENTIFIER_STANDARD.md` §5.3 ya registra un prefijo `DOC` ("Repository Document") sin usar, mientras el esquema actual de `INDEX.yaml` usa una convención kebab-case no relacionada — dos gramáticas de identificador paralelas para el mismo tipo de objeto, el mismo problema estructural que DEC-007 ya resolvió una vez para IDs de fuentes de investigación.
- CANON §14.1 declara la membresía de niveles como listas de prosa en Markdown, no como datos estructurados — `ROADMAP.md` ya nombra este hecho específico ("CANON §14.1 tier-membership decoupling") como deuda técnica abierta, independiente de esta decisión.
- `CROSS_REFERENCE_STANDARD.md` §4 diseña hoy para corregir el desfase después de detectado ("si una referencia en el cuerpo del texto y una entrada aquí discrepan, la referencia en el cuerpo gobierna"), no para prevenirlo — una admisión explícita de que la arquitectura actual espera que `INDEX.yaml` se desactualice y confía en que alguien lo note.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A — Mantener el esquema sin poblar indefinidamente | Cero riesgo adicional; ya es el estado autorizado por DEC-010 | Nunca satisface el propio criterio de éxito de `ROADMAP.md` para la Fase 2 ("una capa de recuperación que existe pero nunca es usada por un agente sería una Fase 2 fallida"); es un punto de paso correcto, no un destino permanente |
| B — Clasificar `INDEX.yaml` como infraestructura generada (artefacto derivado determinísticamente del frontmatter y de CANON §14), población manual descartada como modelo de mantenimiento | Elimina el desfase por construcción para la mayoría de los campos; mantiene una sola fuente de verdad por dato (P-02); dirección consistente con cómo el repositorio ya trata otros datos derivados (`references/bibliography.md`, `metadata/*.yaml`) | Requiere infraestructura nueva (generador, validación, posiblemente CI) antes de dar ningún beneficio — coste real, no trivial |
| C — Arquitectura alternativa (base de datos, búsqueda por embeddings, o abandonar `INDEX.yaml`) | — | Base de datos es infraestructura desproporcionada a la escala actual (~70-100 documentos) y contradice el aplazamiento explícito de migración a almacenamiento estructurado en `KNOWLEDGE_ARCHITECTURE.md`; embeddings sacrifican los campos estructurados y atribuibles (`source_documents`, `confidence`) que exige la disciplina de citación de CANON §9; abandonar `INDEX.yaml` repite el fallo de la Opción A sin evidencia de que la capacidad haya fallado, solo de que aún no se ha probado |

**Decisión:** Opción B. `INDEX.yaml` se clasifica arquitectónicamente como **infraestructura generada** — un artefacto derivado determinísticamente del repositorio (frontmatter de los documentos de origen más la tabla de membresía de niveles de CANON §14) — y no como contenido editorial mantenido a mano. La población manual completa queda descartada permanentemente como modelo de mantenimiento, independientemente de cuándo se autorice la población.

**Alcance explícito de esta decisión:**
- **Autoriza únicamente:** la dirección arquitectónica — que `INDEX.yaml`, cuando se popule, sea un artefacto generado y no un documento mantenido a mano.
- **No autoriza:** la implementación del generador.
- **No autoriza:** la construcción de CI.
- **No autoriza:** la población completa de `INDEX.yaml`.
- **No autoriza:** la migración o adición de campos de frontmatter en documentos de origen.
- **No autoriza:** cambios a CANON §14 — la tabla de membresía de niveles que el generador necesitaría puede vivir como configuración interna del generador o en `REPOSITORY_MAP.md`, sin tocar CANON.
- Cada uno de los puntos anteriores requiere su propia decisión de seguimiento bajo el proceso de CANON §16 antes de implementarse, siguiendo el mismo patrón que DEC-010 ya estableció para la Fase 2.

**Justificación:** Poblar `INDEX.yaml` a mano violaría los tres principios que DEC-010 ya invocó para diferir la población: **P-02** (simplicidad) porque escribir a mano `title`/`path`/`category`/`confidence`/`supersedes` cuando esos hechos ya viven en el frontmatter de origen crea una segunda copia sincronizada manualmente — la misma forma de fallo que la Fase 1 ya corrigió para las reglas de autoridad (DEC-008/DEC-009), reaparecida un nivel más abajo; **P-04** (documentación como infraestructura) porque un catálogo poblado a mano y sin validar es un pasivo activo — una entrada obsoleta no es silencio, es una afirmación falsa con apariencia de infraestructura confiable; **P-05** (medición antes que optimización) porque poblar ~70 entradas es una inversión de optimización sustancial hecha antes de cualquier señal de uso real que la justifique. Un artefacto generado resuelve los tres a la vez: el dato vive una sola vez, en su origen; una entrada desactualizada se vuelve estructuralmente imposible en vez de solo detectable después.

**Criterio de revisión:** Si en el futuro se determina que un artefacto generado es inviable (p. ej. el volumen de campos de juicio editorial —`topics`, `keywords`, `depends_on`, `implemented_by`— resulta demasiado alto para justificar la infraestructura de generación), esta decisión se revisa mediante el proceso de CANON §16, con evidencia concreta del fallo, no por preferencia.

**Documentos afectados:** únicamente `DECISIONS.md` (esta entrada). Ningún otro documento se modifica por esta decisión — específicamente, `INDEX.yaml`, `AI_AGENT_PROTOCOL.md`, `CROSS_REFERENCE_STANDARD.md`, `ROADMAP.md` y `ARCHITECTURE_STATUS.md` permanecen intactos hasta que una decisión de seguimiento autorice cada paso de implementación listado arriba.

---

## DEC-012 — Línea Base de Validación de Recuperación (Retrieval Validation Baseline)

**Fecha:** 2026-07-09
**Estado:** Activa
**Área:** Recuperación de IA / Validación

**Problema:** DEC-010 y DEC-011 autorizaron `INDEX.yaml` en etapa de esquema y su clasificación como infraestructura generada, pero ninguna decisión había medido aún si la capa de recuperación actual funciona en la práctica. Esta decisión registra la primera medición — Baseline v0 — y fija el vocabulario de métricas para toda medición futura, sin autorizar todavía la implementación del generador descrito en `INDEX_GENERATION_SPEC.md`.

**Evidencia — Baseline v0 (5 consultas de prueba):**

| Métrica | Resultado |
|---|---|
| Tasa de descubrimiento de documento canónico | 5/5 |
| Tasa de uso de fallback (búsqueda completa del repositorio) | 3/5 |
| Fricción de recuperación | 2/5 |
| Corrección de resolución de autoridad | 5/5 |
| Detección de conflictos | No medida en Baseline v0 |
| Reporte de confianza | 5/5 |

**Vocabulario fijo de métricas** (único vocabulario válido para reportar resultados de recuperación en este repositorio; Baseline v1 y sucesivas deben usar estos nombres, no métricas ad hoc):
1. Tasa de descubrimiento de documento canónico
2. Tasa de fallback
3. Fricción de recuperación
4. Corrección de resolución de autoridad
5. Detección de conflictos
6. Reporte de confianza

**Decisión:** Se registra Baseline v0 con los resultados de arriba y se fija el vocabulario de seis métricas como estándar del repositorio. **Baseline v1 debe realizarse antes de que cualquier decisión autorice la implementación del generador** — Baseline v0, con solo 5 consultas, es señal inicial, no evidencia suficiente para justificar esa inversión (CANON P-05).

**Regla — tolerancia cero en resolución de autoridad:** la corrección de resolución de autoridad no admite margen de error. Un solo resultado incorrecto en esta métrica, en cualquier baseline futuro, exige investigación inmediata — no se promedia ni se compensa con buenos resultados en las demás métricas, porque CANON §14 depende de esta corrección para toda la jerarquía de precedencia del repositorio.

**Regla — umbrales numéricos diferidos:** los umbrales de aceptación para tasa de fallback y detección de conflictos quedan deliberadamente sin definir hasta Baseline v1. Fijar un umbral con una sola medición de 5 consultas sería optimización antes de medición (P-05).

**Corrección importante — método de prueba para detección de conflictos:** esta decisión **no autoriza introducir conflictos deliberados en documentos canónicos del repositorio** para poblar la métrica de detección de conflictos. Cualquier prueba futura de detección de conflictos debe usar fixtures sintéticos, snapshots de prueba aislados, conflictos históricos ya resueltos (p. ej. los que motivaron DEC-009), u otro método que no pueda contaminar el conocimiento canónico del repositorio.

**Alcance explícito de esta decisión:**
- **Autoriza únicamente:** (a) registrar Baseline v0; (b) fijar el vocabulario de las seis métricas; (c) exigir Baseline v1 antes de cualquier decisión de implementación del generador.
- **No autoriza:** implementación del generador; CI; población de `INDEX.yaml`; migración de frontmatter; cambios a CANON; creación de infraestructura de pruebas sintéticas; creación de `RETRIEVAL_VALIDATION_PROTOCOL.md` ni ningún otro documento nuevo.

**Criterio de revisión:** al completarse Baseline v1, esta entrada se revisa para fijar los umbrales diferidos arriba y para decidir, con evidencia de más de un ciclo, si la implementación del generador queda justificada.

**Documentos afectados:** únicamente `DECISIONS.md` (esta entrada). `INDEX.yaml`, `INDEX_GENERATION_SPEC.md`, `AI_AGENT_PROTOCOL.md`, CANON, `ROADMAP.md` y `ARCHITECTURE_STATUS.md` permanecen intactos.

---

## DEC-013 — Especie Prioritaria de Arranque: Lentinula edodes (Shiitake)

**Fecha:** 2026-07-14
**Estado:** Activa
**Área:** Producción / Estrategia

**Problema:** La documentación seguía presentando *Pleurotus djamor* como especie prioritaria de Fase 1, pero esa prioridad ya no representa la dirección definida por el propietario. El proyecto debe comenzar enfocado en shiitake y evitar diseñar el arranque alrededor de Pleurotus.

**Decisión:** *Lentinula edodes* (shiitake) es la especie prioritaria de arranque. *Pleurotus djamor* deja de ser especie activa o enfoque inicial y queda como candidata futura. DEC-004 queda supersedida. DEC-005 deja de gobernar el sustrato de Fase 1 porque la paja pasteurizada no corresponde al sistema inicial de shiitake.

**Implicaciones operacionales:**
- El proyecto permanece en pre-producción, con 0 lotes activos.
- El primer lote requiere spawn de shiitake con cepa y proveedor identificados.
- El sustrato inicial será una formulación para shiitake basada en serrín de madera dura suplementado o una alternativa local validable; la receta exacta requiere una decisión separada basada en disponibilidad y ensayo.
- Los bloques suplementados deben esterilizarse. El autoclave presente en sitio debe comisionarse y validar su ciclo con carga representativa antes de producir.
- Los parámetros ambientales, cronograma, códigos de lote y métricas deben usar *L. edodes* como referencia primaria.
- No se introduce una segunda especie antes de completar y revisar los primeros ciclos documentados de shiitake.

**Justificación:** La prioridad de especie es una decisión estratégica del propietario. Shiitake también encaja con el posicionamiento gourmet y con el clima frío de Tenjo, aunque exige mayor control de proceso, esterilización validada y ciclos más largos. Estas dependencias se aceptan explícitamente como parte del arranque.

**Riesgos conocidos:** Ciclo de 90–150 días; variabilidad térmica entre cepas; disponibilidad incierta de spawn identificado en Colombia; riesgo alto de contaminación si el ciclo de esterilización o la inoculación aséptica no están validados.

**Criterio de revisión:** Revisar la estrategia después de tres ciclos completos y trazables de shiitake, o antes si no se consigue una cepa viable, no puede validarse la esterilización o las condiciones térmicas impiden fructificación repetible.

**Implementación:** El propietario autorizó explícitamente la propagación operacional el 2026-07-24. Cualquier documento que presente *P. djamor* como especie activa, producto principal, sustrato inicial o referencia de setpoints contradice esta decisión. Los rangos de shiitake se aprueban por cepa y lote; no se heredan de Pleurotus.

**Enmienda 2026-11-08 (presentación comercial):** El propietario decidió mantener la melena de león (*Hericium erinaceus*) junto al shiitake al frente de la presentación comercial (hero, imagen social y ficha de especie). Esto cambia la presentación, no el arranque de producción. Shiitake sigue siendo la única especie con spawn, sustrato y lote previstos; para la melena no hay cepa identificada, sustrato validado, ciclo ni fecha de producción. En consecuencia:
- La frase «No se introduce una segunda especie antes de completar y revisar los primeros ciclos documentados de shiitake» rige la **producción**. No rige qué especies aparecen en piezas comerciales.
- La ficha de melena lleva el mismo aviso de interés que la de shiitake. Ningún texto afirma disponibilidad, precio, fecha de cosecha ni beneficios.
- Cuándo se cultiva la melena lo fija una decisión de producción separada, tras el criterio de revisión de arriba.
- Las demás especies (eryngii, ostra y otras) siguen como láminas del cuaderno, sin aviso de consulta.

**Documentos afectados:** `README_MCP.md`, `INDEX.yaml`, `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md`, `00_project/current_state.md`, fichas de especie, `02_substrates/`, `03_spawn/`, `04_facility/`, `05_equipment/`, `06_operations/`, `07_business/`, `08_brand/packaging.md`, `09_research/research_summaries.md`, `metadata/species.yaml`, `metadata/substrates.yaml`, `metadata/kpis.yaml` y `CHANGELOG.md`.

---

## DEC-014 — Laboratorio limpio de Bogotá en la terraza

**Fecha:** 2026-07-24
**Estado:** Activa
**Área:** Infraestructura / Laboratorio urbano

**Problema:** El diseño anterior asignaba el pasillo cerrado de la casa en Bogotá al SAB o a una futura LAF. Sebastián confirmó que el pasillo es demasiado angosto para alojar la mesa inoxidable de 2,00 × 0,70 m, el equipo, el operador y la circulación. Mantener esa asignación produciría una planta que cabe en el documento y no puede operar físicamente.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Pasillo cerrado como laboratorio | Separación natural entre garaje y terraza | Ancho insuficiente; no admite mesa, operador y salida |
| Garaje como laboratorio | Servicios y autoclave próximos | Polvo, materias primas, carro, lavadora y proceso sucio |
| Terraza con módulo limpio independiente | Permite mesa de 2 m, SAB y reserva para LAF; acceso directo a incubación | Requiere cerramiento, filtración, separación ambiental y verificación estructural |

**Decisión:** El pasillo funciona como transición sanitaria y control de acceso. El laboratorio limpio de Bogotá se ubica en un recinto cerrado sobre la terraza, cerca de la puerta, con una mesa de 2,00 × 0,70 m, SAB en la fase inicial y reserva para una futura LAF. La terraza se sectoriza en laboratorio limpio, incubación seca y fructificación húmeda.

**Condiciones de diseño:**

- El operador accede al laboratorio sin atravesar fructificación.
- El laboratorio no comparte retorno de aire con las carpas.
- Incubación no se ubica dentro de la sala negativa ni del circuito de esporas.
- La baranda es el borde de la placa y no recibe apoyos o anclajes.
- Las dimensiones de la terraza y la retícula de 60 × 60 cm son provisionales hasta levantamiento.
- La lona Toolcraft 5 × 7 m es una segunda piel de cubierta; no reemplaza la envolvente rígida.
- CloudLab 844 y Terra Fungus conservan su ubicación operacional documentada en Tenjo. Esta decisión reserva espacio en Bogotá y no autoriza traslado.
- No se aprueban setpoints ambientales mediante esta decisión.

**Evidencia:** Observación directa del propietario sobre el ancho del pasillo, fotografías y croquis de la terraza, huella confirmada de la mesa y fichas dimensionales de las cámaras. guide_004, pp. 35–36, respalda el traslado protegido a un recinto limpio; p. 45 respalda la compartimentación de incubación y fructificación.

**Criterio de revisión:** Revisar si un levantamiento métrico demuestra que la terraza no puede alojar el módulo limpio con circulación segura, si aparece otro cuarto interior adecuado o si la verificación estructural impide el cerramiento propuesto.

**Documentos afectados:** `04_facility/home_rnd_lab.md`, `04_facility/laboratory.md`, `04_facility/incubation.md`, `04_facility/master_blueprint.md`, `05_equipment/martha.md`, `metadata/equipment.yaml` y `CHANGELOG.md`.

---

## DEC-015 — Calificación de Módulos Secundarios de Incubación

**Fecha:** 2026-07-26
**Estado:** Activa — autorización limitada a prototipo
**Área:** Infraestructura / Incubación / Producción

**Nota de identificador:** `DEC-014` corresponde a “Laboratorio limpio de Bogotá en la terraza”, registrado arriba con fecha 2026-07-24. Esta decisión usa `DEC-015` para preservar la secuencia temporal.

**Problema:** El programa de shiitake requiere una solución de incubación que permita aislar fallos, organizar cargas y controlar temperatura en Tenjo. La propuesta inicial de cajas apilables mezclaba una decisión de arquitectura con especificaciones no validadas —hermeticidad, drenaje “MERV-13”, aislamiento expresado sin sistema completo, temperatura universal y capacidad proyectada— y podía provocar una compra de volumen antes de medir bolsa, módulo y recinto como un solo sistema.

**Alternativas evaluadas:**

| Opción | Ventajas | Riesgos o límites actuales |
|---|---|---|
| Estantería abierta en recinto acondicionado | Acceso simple; ventilación natural alrededor de bolsas; componentes comerciales | Menor contención secundaria; requiere diseñar el recinto y la separación entre cargas |
| Recinto de incubación dedicado | Control ambiental centralizado; operación convencional | Inversión mayor; un fallo común puede afectar toda la carga |
| Cajas plásticas ventiladas como envolvente secundaria | Modularidad, derrames contenidos, unidades reemplazables y ensayos por muestra | Puede acumular calor/CO₂, deformarse bajo carga o dificultar limpieza si se adopta sin calificación |

**Decisión:** Se autoriza únicamente la **calificación de hasta tres muestras físicas** de cajas de 60 × 40 × 40–41 cm como envolventes secundarias ventiladas para incubación. Las cajas no quedan adoptadas como línea base de producción y no se autoriza comprar 18 torres, 54 cajas ni otra cantidad superior a tres muestras.

La operación normal no es hermética. Las bolsas conservan su propio intercambio gaseoso mediante el parche filtrante; la caja debe demostrar que no obstruye ese intercambio, no acumula calor o CO₂ y puede limpiarse y manipularse de forma segura. El cierre completo se limita a traslado o cuarentena breve de material sospechoso.

**Alcance autorizado:**

- solicitar cotizaciones y fichas técnicas;
- adquirir hasta tres muestras;
- montar junta, cierres, aislamiento exterior, rejilla, bandeja, ventilación e instrumentación de prototipo;
- ejecutar perfil del sitio, pruebas vacías, carga simulada y un piloto biológico pequeño si los gates críticos pasan;
- usar ESPHome para control local y registro con arranque seguro;
- retener una unidad patrón y definir inspección de recepción/control de cambios.

**No autoriza:**

- compra en volumen;
- capacidad productiva proyectada;
- setpoint térmico universal, duración universal o potencia fija del PTC;
- caja hermética durante incubación normal;
- drenaje permanente antes de demostrar su necesidad;
- “MERV-13” aplicado a drenaje;
- depender exclusivamente de ESPHome, Wi‑Fi o Home Assistant para seguridad térmica;
- declarar una referencia comercial aprobada antes de completar los ensayos.

**Condiciones de calificación:**

| Gate | Requisito para cerrar |
|---|---|
| Documental | Resina y grado, contenido reciclado si aplica, dimensiones, carga, apilamiento, temperatura, garantía, lote y repuestos documentados |
| Mecánico inicial | Torre de tres cajas con carga representativa durante siete días sin pérdida funcional |
| Fluencia prolongada | Al menos 30 días cargada o un ciclo biológico completo sin deformación progresiva |
| Limpieza | Treinta ciclos con detergente/desinfectante aprobado sin daño ni retención de líquido |
| Térmico | Ensayos vacío, carga simulada y piloto; mapa base–centro–tope interpretado con offsets de sensores |
| Gas/ventilación | Perfil cargado frente a referencia abierta sin acumulación monotónica de CO₂ ni obstrucción de parches |
| Condensación | Sin agua libre sobre bolsas, aislamiento, cableado, sensores o calefactor |
| Eléctrico | Arranque OFF, sensor inválido, ventilador detenido, relé pegado y retorno de energía contenidos por protecciones físicas; revisión RETIE aplicable cerrada |
| Operativo | Desmontaje, inspección, lavado y manipulación seguros por el operador |
| Proveedor | Unidad patrón, inspección por lote y notificación/control de cambios establecidos |
| Costo total | Caja, tapa, junta, cierres, aislamiento, interior, ventilación, sensores, calefacción, control, protección, flete y mano de obra cotizados |

Un gate `FAIL` u `OPEN` bloquea la compra en volumen. La pantalla mecánica de siete días no reemplaza el seguimiento de fluencia de 30 días o ciclo completo.

**Instrumentación autorizada para calificación:**

- SHT45 con membrana PTFE integrada o capuchón protector equivalente;
- tres DS18B20 comparados juntos durante 48–72 h, identificados por dirección y con offsets registrados;
- SCD30 temporal usando una sola estrategia de compensación: altitud fija o presión ambiente, no ambas;
- ESP32/ESPHome con calefactor y ventilador en `ALWAYS_OFF` al reinicio;
- PTC externo en plenum, termostato físico, fusible térmico, protección de circuito e interbloqueo de ventilador.

**Justificación:** La decisión conserva la modularidad como hipótesis verificable sin convertirla en compra irreversible. Cumple CANON P-03 al aislar el experimento, P-05 al exigir medición antes de escala, y los principios de seguridad y mantenibilidad al separar control operativo de protección física. La evidencia y sus límites están consolidados en `09_research/incubation_module_engineering_review_2026-08-05.md` (`DOC-0051`).

**Criterio de revisión:** Revisar al completar tres muestras, todos los gates y el primer ciclo biológico piloto. La escala requiere una **decisión posterior independiente** basada en resultados, costo total, operación y comparación con estantería/recinto. Si la arquitectura acumula calor o CO₂, presenta fluencia, retiene humedad, falla limpieza/seguridad o no justifica su costo, se corrige o descarta.

**Documentos afectados:** `04_facility/incubation.md`, `04_facility/master_blueprint.md`, `05_equipment/environmental_control.md`, `07_business/suppliers.md`, `09_research/incubation_module_engineering_review_2026-08-05.md`, `10_ai_workflows/OAP-0001-modular-incubation-validation.md` y `FARM_BRAIN.md`.

---

## DEC-016 — Esterilización obligatoria como bloqueo en Setas OS (D-3)

**Fecha:** 2026-10-17
**Estado:** Activa
**Área:** Producción / Setas OS

**Problema:** El catálogo de especies anota "REQUIERE ESTERILIZACIÓN" para shiitake, pero Setas OS no lo hacía cumplir. El bloque canónico de shiitake (79 % aserrín de roble, 20 % salvado de trigo y 1 % CaCO₃) con pasteurización recibía el estado `needs_work`, no un bloqueo. Para el Lote 1 era un riesgo de contaminación.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Solo advertencia en el diagnóstico | No toca `scoring.js` (ADR-0004) | El operario puede planificar el lote igual |
| Bloqueo de viabilidad (`safety.status = 'hold'`) y de "Planificar lote" | Impide la acción insegura y no cambia pesos, umbrales ni el puntaje en autoclave | Exige actualizar el hash de integridad de `scoring.js` |

**Decisión:** Bloqueo. Las especies con `requires_sterilization: true` (shiitake, melena de león, reishi y nameko) quedan en `hold` con cualquier tratamiento que no sea autoclave, y "Planificar lote" queda deshabilitado. Sebastián aprobó la actualización del hash de `scoring.js`.

**Justificación:** El costo de un lote contaminado es mucho mayor que el de una compuerta que a veces sea más estricta de lo necesario. No es una calibración: no usa evidencia de producción ni cambia el ranking entre recetas en autoclave, así que respeta ADR-0004.

**Criterio de revisión:** Una política validada por especie y sustrato (Etapa 1.5 del plan) que demuestre que un tratamiento distinto es aceptable para una combinación concreta.

**Documentos afectados:** `field-os-simulador/setas-os/substrate-catalog.js`, `scoring.js`, `scoring-integrity.test.js`, `docs/superpowers/plans/2026-10-17-setas-os-lot1-viability-final-plan.md`.

---

## DEC-017 — Reservas concurrentes de Bodega: detectar y mostrar (D-1)

**Fecha:** 2026-10-17
**Estado:** Activa
**Área:** Setas OS / Sincronización

**Problema:** Dos equipos sin conexión pueden reservar o consumir el mismo stock. Había que decidir si Setas OS debe impedirlo o detectarlo.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Detectar y mostrar (ADR-0009 D3: `sobregiroKg`, "Recuento necesario") | Ya está implementado y funciona sin conexión | Permite un sobregiro temporal |
| Reservas pendientes hasta que el servidor las acepte | Impide el sobregiro | Planificar sin conexión deja de comprometer stock; mucha complejidad nueva |

**Decisión:** Mantener detectar y mostrar. El criterio de aceptación es "sobregiro visible, sin pérdida silenciosa", no "sin sobreasignación".

**Justificación:** Con un cuidador en sitio y dirección remota, el consumo simultáneo del mismo lote de insumo es raro a la escala actual.

**Criterio de revisión:** Más de un operario en sitio, o un sobregiro que cause una pérdida real de producción.

**Documentos afectados:** `docs/adr/0009-multi-device-sync.md`, `docs/superpowers/plans/2026-10-17-setas-os-lot1-viability-final-plan.md`.

---

## DEC-018 — Retirar la cola `field_events` (D-5)

**Fecha:** 2026-10-17
**Estado:** Activa
**Área:** Setas OS / Sincronización

**Problema:** `field-event-sync.js` envía a la Cloud Function `acceptFieldEvent`, que no puede desplegarse en el plan Spark. Las reglas niegan toda escritura directa a `field_events`, así que cada evento encolado falla.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Retirar la cola y usar la cola única de ADR-0009 | Una sola ruta y un solo estado visible para el operario | Hay que migrar o descartar los eventos pendientes en IndexedDB |
| Enrutar `field_events` a través de `remote-sync` | Conserva el modelo de eventos de campo | Exige nuevas reglas y una colección más en `COLECCIONES` |

**Decisión:** Retirar la cola `field_events`. Los eventos de campo salen por la cola única de ADR-0009.

**Justificación:** La ruta actual nunca llega a Firestore. Mantenerla da una falsa sensación de que los datos están guardados.

**Criterio de revisión:** Pasar al plan Blaze con Cloud Functions desplegadas.

**Documentos afectados:** `field-os-simulador/setas-os/field-event-sync.js`, `firebase/firestore.rules`, `docs/superpowers/plans/2026-10-17-setas-os-lot1-viability-final-plan.md`.

---

## DEC-019 — Lote 1 de shiitake con cepa no identificada (riesgo aceptado)

**Fecha:** 2026-10-25
**Estado:** Activa
**Área:** Producción / Investigación

**Problema:** La compuerta "Spawn trazable" de `06_operations/quality_control.md` pide cepa o código del proveedor, y el lote 1 pide clase térmica identificada. Fungiilab, el proveedor del piloto, vende micelio nacional de *L. edodes* sin nombre de cepa ni clase térmica en su catálogo, y no se espera obtenerlos. Una búsqueda web tampoco encontró información pública del proveedor (`09_research/shiitake_verificacion_web_2026-10-25.md`).

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Cambiar de proveedor a uno que informe la cepa | Cumple la compuerta tal como está escrita | Retrasa el piloto; sin proveedor identificado en Colombia |
| Aceptar la cepa como no identificada y caracterizarla en el piloto | El piloto de incubación y de automatización avanza; la respuesta de la cepa pasa a ser un resultado medido | La estrategia térmica de fructificación y de choque frío no se conoce de antemano; los resultados no se extrapolan a otras cepas |
| Pedir a Fungiilab solo la clase de fructificación | Reduce la incertidumbre con poco esfuerzo | Depende de que respondan |

**Decisión:** Se elige aceptar la cepa como **no identificada** para el lote 1 del piloto. Decisión del propietario del proyecto, 2026-10-25. Condiciones:

- La trazabilidad del spawn sigue bloqueando la inoculación: lote, fecha de elaboración, fecha y condición de recepción, almacenamiento.
- El campo cepa se registra como "no identificada" y la clase térmica como "desconocida". No se copia la banda de otra cepa como si fuera de esta.
- La banda de incubación es una propuesta provisional dentro del rango de diseño del KB, sin aprobar hasta que Sebastián apruebe la especificación del lote.
- El piloto caracteriza la cepa: días hasta la colonización, inicio del pardeamiento, calor de núcleo observado y respuesta a la inducción con y sin frío.
- Ningún resultado se usa para escalar a producción comercial sin identificar la cepa o sin repetir el ciclo.

**Justificación:** El riesgo de no conocer la clase térmica recae sobre todo en la fructificación y la inducción, no en la incubación que prueba el piloto (lectura a partir de `01_species/lentinula_edodes.md`, que no fija un setpoint universal, y de la nota de verificación web). La trazabilidad del spawn, que es lo que permite atribuir resultados, se conserva.

**Criterio de revisión:** Fungiilab informa la cepa o su clase térmica; los bloques maduran y no responden a ninguna inducción; o antes de planificar una segunda tanda o escalar.

**Documentos afectados:** `06_operations/quality_control.md`, `06_operations/lote1_shiitake_especificacion_ambiental.md`, `06_operations/piloto_shiitake_incubacion_protocolo.md`, `01_species/lentinula_edodes.md`, `09_research/shiitake_verificacion_web_2026-10-25.md`, `CURRENT_OPERATIONS.md`, `CHANGELOG.md`.

---

## DEC-020 — Margen de contribución mínimo del 40 % para shiitake fresco

**Fecha:** 2026-11-03
**Estado:** Activa
**Área:** Negocio

**Problema:** `07_business/pricing.md` define el precio mínimo como costo variable + logística + merma + margen aprobado, pero no había un margen aprobado. Sin ese margen no se puede calcular el piso de precio cuando cierre el lote piloto.

**Alternativas evaluadas:**

| Opción | Efecto |
|---|---|
| 30 % | Piso más bajo; deja entrar más fácilmente a restaurantes, pero con menos colchón frente a merma y costos no medidos |
| 40 % | Piso más alto; protege mejor mientras el costo y el rendimiento aún no están medidos |

**Decisión:** Se usa un margen de contribución mínimo del 40 % sobre el precio neto cobrado: `precio mínimo = (costo variable por kg vendible + logística por kg) / (1 − 0,40)`.

**Justificación:** Hay 0 lotes cerrados, así que el costo por kg vendible y la merma son desconocidos. Un margen más amplio cubre ese error mientras se mide. No fija ningún precio publicado: los precios siguen bloqueados hasta que existan datos del lote piloto, según `pricing.md`.

**Criterio de revisión:** Revisar cuando haya 3 lotes cerrados con costo y kg vendibles medidos, o si un canal objetivo (restaurantes) queda fuera de precio de forma sostenida.

**Documentos afectados:** `07_business/pricing.md`, `docs/research/plan-comercial-12-meses.md`

---

## DEC-021 — Candidatos nacionales de spawn de shiitake condicionados a cuestionario

**Fecha:** 2026-11-03
**Estado:** Activa
**Área:** Producción / Negocio

**Problema:** Un reporte externo (`09_research/auditoria_seleccion_inoculo_shiitake_2026-11-03.md`, DOC-0135) identifica otros productores nacionales de shiitake. Ninguno publica cepa, lote ni formato de spawn verificables, y el único con precio público vende un tubo de agar, que no inocula bloques sin laboratorio.

**Alternativas evaluadas:**

| Opción | Efecto |
|---|---|
| Añadirlos como candidatos condicionados al cuestionario | Fungiilab sigue como proveedor del lote 1; se abre una vía de comparación sin gastar |
| Sustituir a Fungiilab por Setas de Siecha | Cambia el piloto con una ficha que ni siquiera confirma presentación en grano |

**Decisión:** Se eligen los candidatos condicionados. Setas de Siecha, Nutrisetas y Los Fungis Colombia reciben el cuestionario Q-01 a Q-06 antes de cualquier compra. Pasan a ensayo exploratorio solo con respuesta escrita que cumpla spawn en grano estéril o bloque colonizado, código de cepa con lote y fecha, y reposición por contaminación. Se descartan los anuncios anónimos de MercadoLibre y el grano seco de Etsy. La importación de inóculo queda fuera del arranque. No se compra un tubo de agar para expandirlo mientras el laboratorio no esté comisionado. **DEC-019 no se revoca.**

**Justificación:** La trazabilidad del spawn es lo que permite atribuir resultados. El costo de preguntar es casi nulo y no toca el piloto en curso.

**Criterio de revisión:** Respuesta de un candidato; decisión de ampliar el lote de 30 bloques para un ensayo comparativo (SH14); o respuesta del ICA sobre importación (SH15). Los umbrales de decisión del reporte (EB comercializable ≥ 60 %, CV ≤ 15 %) no están aprobados.

**Documentos afectados:** `07_business/suppliers.md`, `09_research/unresolved_questions.md`, `01_species/lentinula_edodes.md`, `CHANGELOG.md`.

---

## DEC-022 — Ruta de procesamiento de shiitake: fresco entero primero, deshidratado entero condicionado

**Fecha:** 2026-11-04
**Estado:** Activa
**Área:** Negocio / Marca

**Problema:** No había decisión sobre si el shiitake se vende fresco o con algún procesamiento (deshidratado, polvo, extracto, snack, conserva). Cada formato cambia la ruta sanitaria, los competidores, el costo y la identidad de marca. Sin esta decisión, el excedente de cosecha podría terminar en un producto transformado sin comprador ni autorización.

**Evidencia:**
- Fresco entero sin transformar: exceptuado de NSA/PSA/RSA (Res. 3168/2015, art. 1). Troceado o transformado no hereda la excepción (`07_business/regulatory_framework.md`). Tier 1.
- Deshidratado de un solo ingrediente: riesgo B (Res. 719/2015, anexo 4.8.1), ruta general NSA; exento de sellos frontales. Tier 1.
- 120.000–180.000 COP/kg seco equivalen a 24.000–45.000 COP/kg hidratado (DOC-0133), frente a precios publicados de fresco de 48.000–64.000 COP/kg (DOC-0132). Los precios de seco no están verificados; los de fresco son de lista, no transacciones.
- China aporta ≈93 % de la cantidad importada de hongos secos (WITS H0 071230, 2025). Tier 1.
- Setas Doradas, en Tenjo, ya ofrece shiitake y snacks/dips (Golden Bites). Observación comercial no verificada (DOC-0132 §3.3).
- 0 lotes cerrados; G1–G5 en No-Go (`CURRENT_OPERATIONS.md`).

**Alternativas evaluadas:**

| Opción | Efecto |
|---|---|
| A. Solo fresco entero | Conserva la excepción sanitaria y el margen de DEC-020; no resuelve merma ni vida útil |
| B. Fresco entero ahora; deshidratado entero condicionado | Igual que A durante el piloto; abre una segunda línea solo con comprador y economía demostrados |
| C. Polvos, extractos, snacks o conservas | Clasificación propia por producto y, si es suplemento, registro (Decreto 3249); choca con «sin promesas medicinales»; competidor directo en Tenjo; es un desarrollo de producto aparte |

**Decisión:** Se elige la opción B. Decisión del propietario del proyecto, 2026-11-04.

- El producto comercial del piloto es shiitake **fresco entero**, con corte de pie como única intervención. Confirmar con la autoridad competente que esa presentación conserva la excepción.
- El **deshidratado entero de un solo ingrediente** es la única línea transformada candidata. Se activa solo cuando se cumplan las cuatro condiciones:
  1. tres ciclos cerrados con kg vendibles medidos (criterio de DEC-013);
  2. un comprador identificado con una especificación de seco que el importado no cubre, registrada con la ficha de `07_business/pricing.md`;
  3. un precio de seco que cumpla un margen de contribución propio, con secado, energía, merma y empaque incluidos. DEC-020 rige solo el fresco; el seco requiere su propia decisión de margen;
  4. ruta NSA, ficha técnica y rotulado confirmados para el producto concreto.
- El deshidratado lleva grado y comprador propios. No es salida para el fresco rechazado (`07_business/pricing.md`, Prohibiciones).
- Quedan fuera polvos, extractos, cápsulas, tinturas, snacks, dips y conservas. Reabrirlos exige una decisión separada.

**Justificación:** Solución más simple aceptable (CANON §16): el fresco entero no añade proceso, trámite ni equipo antes de validar el cultivo. El deshidratado entero es la extensión de menor riesgo sanitario y la única coherente con «Hongos para cocinar con criterio» (caldo, dashi, base umami); su economía no está demostrada y por eso queda condicionado. La opción C contradice la identidad (`08_brand/identity.md`: sin promesas medicinales) y DOC-0132 §10 la trata como otro negocio.

**Implicaciones de marca:** una sola marca, sin submarca para el seco. Rótulo con lote y fecha de cosecha; rendimiento de rehidratación y vida útil «por medir» hasta medirse. Misma voz: uso culinario en infinitivo.

**Medición:** el piloto registra por lote kg cosechados, kg vendibles, merma y vida útil del fresco entero según `06_operations/quality_control.md`. No se ensaya secado hasta cumplir la condición 1.

**Criterio de revisión:** se cumplen las cuatro condiciones del deshidratado; un comprador pide de forma reiterada troceado, seco u otro formato; la autoridad indica que el corte de pie pierde la excepción; o la merma de fresco medida supera lo que el margen de DEC-020 absorbe.

**Documentos afectados:** `07_business/pricing.md`, `07_business/regulatory_framework.md`, `08_brand/identity.md`, `08_brand/packaging.md`, `CHANGELOG.md`.

---

## DEC-023 — Incubadora piloto sin sondas de núcleo por ahora (riesgo aceptado)

**Fecha:** 2026-11-12
**Estado:** Activa
**Área:** Automatización / Producción

**Problema:** `04_facility/incubation.md`, `05_equipment/environmental_control.md`, la asignación de sensores del 2026-11-11 y `esphome/incubadora_piloto.yaml` piden sondas DS18B20 para el mapa térmico y el núcleo de un bloque indicador. El inventario no confirma ninguna sonda en propiedad y el propietario considera su costo demasiado alto para esta etapa. Sin una decisión escrita, el microlote de cuatro bolsas quedaría bloqueado por un requisito que no se va a cumplir pronto, o se operaría contradiciendo los documentos.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Comprar las sondas antes de instrumentar la incubadora | Cumple los documentos tal como están; detecta calor interno entre visitas | Costo que el propietario no asume ahora; retrasa la instrumentación |
| Operar sin núcleo: aire continuo y superficies medidas a mano | Usa equipo ya disponible más un termómetro infrarrojo; la incubadora se instrumenta ya | El calor interno del bloque no se observa; nada vigila las superficies entre visitas |

**Decisión:** Por ahora la incubadora piloto se instrumenta sin sondas de núcleo ni mapa térmico DS18B20. Se mide:

- aire a la altura de la carga, de forma continua, con un SHT45 breakout protegido (nodo `setas-incubacion-01`, sala `incubacion_01`);
- aire en un segundo punto con un Inkbird, como testigo independiente con registro manual;
- superficies con termómetro infrarrojo en cada visita: un punto marcado por bolsa y parches fijos de cinta mate sobre acero, juntas, apoyos de madera y piso, porque el metal desnudo y el Mylar falsean la lectura.

Las lecturas de infrarrojo son comparativas (bolsa contra aire, bolsa contra bolsa, visita contra visita), no temperaturas de núcleo. Se registran por bloque con fecha, hora y operador.

**Lo que esta decisión no cambia:**

- Las protecciones físicas independientes (termostato de corte, fusible térmico, detección de ventilador detenido, diferencial) y la revisión eléctrica previa a cualquier prueba con tensión siguen siendo obligatorias. El infrarrojo no sustituye ninguna.
- `esphome/incubadora_piloto.yaml` sigue siendo de banco. Exige cuatro DS18B20 y trata la ausencia de núcleo como alarma; debe adaptarse a control por aire y revisarse antes de usarse. Esta decisión no modifica firmware.
- No se inventan lecturas de núcleo ni de sustrato. En Setas OS y en la ficha del lote el núcleo figura como «sin sensor», no como «en rango».
- No aprueba consignas ni bandas de incubación.

**Justificación:** Solución más simple aceptable (CANON §16) para una carga de cuatro bolsas separadas, donde el calor acumulado entre bloques es un riesgo menor que con la carga de 30 bloques. La ausencia del dato se declara en lugar de completarse con una estimación (`06_operations/quality_control.md`, Principios).

**Riesgo aceptado:** un sobrecalentamiento interno entre visitas no se detecta. Una colonización lenta o un bloque dañado no podrá atribuirse ni descartarse como efecto térmico; se registra como dato faltante.

**Criterio de revisión:** antes de cargar más de cuatro bolsas o de calificar la incubadora con 30 bloques (DOC-0122/DOC-0123); si una bolsa marca de forma repetida una superficie claramente más caliente que las demás o que el aire; si aparece daño compatible con calor; o si se consigue al menos una sonda para un bloque indicador.

**Documentos afectados:** `05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md`, `09_research/guia_prototipo_incubadora_placas_borrador.md`, `CHANGELOG.md`. Quedan sin modificar, y prevalecen en lo no cubierto aquí, `04_facility/incubation.md`, `05_equipment/environmental_control.md` y `esphome/incubadora_piloto.yaml`.

---

## DEC-024 — CANON v1.4: reglas de secuencia como valores por defecto con desviación documentada

**Fecha:** 2026-11-13
**Estado:** Activa
**Área:** Arquitectura / Gobernanza

**Problema:** Una auditoría de gobernanza encontró que el CANON v1.3 (autoridad máxima, §14.1) contenía reglas de secuencia redactadas como absolutas que decisiones posteriores ya habían dejado atrás: la Fase 1 de laboratorio decía «sin esterilización a presión» mientras DEC-013 fijó shiitake como especie de arranque y DEC-016 hizo obligatoria la esterilización; §17 exigía sensor de respaldo en todo punto crítico mientras DEC-023 opera la incubadora piloto sin sondas de núcleo; §18 exigía un número estadísticamente significativo de ciclos antes de cambiar un SOP, con cero lotes activos. Esas decisiones contradecían formalmente al documento de mayor autoridad. Además, §7 contenía decisiones de sensores, que §1.1 excluye del CANON, y §11 y §16 ubicaban el registro de decisiones en `FARM_BRAIN.md`, en contra de §14.1 y de `EDITORIAL_GUIDELINES.md`.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Reescribir las fases del CANON para que describan el estado actual | Elimina las contradicciones de hoy | Vuelve a fijar detalle operativo en el CANON; la próxima decisión lo deja obsoleto otra vez |
| Mantener las reglas como valores por defecto y añadir un mecanismo formal de desviación documentada | El CANON conserva la ruta de menor riesgo sin bloquear decisiones justificadas; cada desviación queda con riesgo, controles y criterio de revisión | Añade una sección al CANON; exige disciplina al registrar desviaciones |

**Decisión:** CANON v1.4:

- Nueva §16.1 «Documented Deviation». Las reglas de secuencia y cobertura (§4 fases de infraestructura, §5 niveles de laboratorio, §6 segunda especie, §17 redundancia, §18 ciclo de medición) son valores por defecto. Apartarse de ellas es válido solo con una entrada en `DECISIONS.md` que registre la regla, el riesgo aceptado, los controles vigentes y el criterio de revisión. Los Principios (§3), las Prioridades Estratégicas (§12) y el orden de prioridad de Ingeniería (§15) no admiten desviación.
- §5: las fases pasan a llamarse niveles de capacidad de laboratorio. El tratamiento del sustrato deja de formar parte de ellos: lo determina el requisito biológico de la especie y el sustrato (§15).
- §7: las decisiones de sensores salen del CANON; rigen DEC-002, DEC-003 y `05_equipment/environmental_control.md`.
- §11 y §16: el registro de decisiones es `DECISIONS.md`; `FARM_BRAIN.md` refleja el estado resultante.
- §18: el ciclo aplica a la optimización de un proceso con línea base medida; se permite adoptar un cambio como provisional, etiquetado así en el SOP.

**Desviaciones vigentes reconocidas bajo §16.1:** DEC-013 y DEC-016 (especie de arranque y esterilización, respecto a §5 y §6), DEC-019 (cepa no identificada) y DEC-023 (incubadora sin sondas de núcleo, respecto a §17). Cada una conserva su propio riesgo aceptado y criterio de revisión; esta decisión no los modifica.

**Lo que esta decisión no cambia:** ningún parámetro biológico, SOP, consigna, umbral de §13 ni regla de precedencia de §14.

**Justificación:** P-02 (simplicidad) y §21: un CANON que fija detalle operativo se contradice cada vez que la operación cambia, y un documento rector que se incumple de forma rutinaria deja de regir. Separar principio de valor por defecto mantiene estable el CANON y traslada la variación a `DECISIONS.md`, que es donde §14 la ubica.

**Criterio de revisión:** si se acumulan más de cinco desviaciones activas sobre una misma regla, la regla se reevalúa; revisión programada del CANON el 2026-12-29.

**Documentos afectados:** `SETAS_DE_LA_PENA_CANON.md`, `AGENTS.md`, `CHANGELOG.md`, `../AGENTS.md`, `../CLAUDE.md`.

---

## DEC-025 — Controlador comercial UIS (AC Infinity Controller 69 Pro) para H4 y T7 de fructificación; el ESP32 sigue como única fuente de datos

**Fecha:** 2026-11-19
**Estado:** Activa — aprobada por el propietario el 2026-12-01 con el texto revisado (mejoras M1–M8 de DOC-0156). El controlador no gobierna equipos con bloques dentro hasta cumplir M1, M2 y las pruebas de banco 1–6.
**Área:** Automatización / Equipos

**Problema:** El firmware de banco de CLOUDLAB 844 (`cloudlab_esp32.yaml`) no controla el CloudForge T7 ni el Cloudline H4: la KB prohíbe inferir su interfaz eléctrica y ambos siguen bloqueados por comisionamiento (caudal del H4; calibración de HR en rango alto y protección frente al agua para el T7). El propietario reporta **dos Controller 69 Pro** en su poder (DOC-0150, 2026-11-26), pendientes de identificación física (modelo y número de serie) y de prueba. Hay que decidir si se usan, para qué equipos y qué papel conserva el ESP32 frente a DEC-001 y DEC-006, sin romper CANON §7 (toda acción automatizada deja registro) ni §17 (respaldo manual de cada actuador crítico), que no admiten desviación por §16.1.

**Lo leído en los manuales y fichas oficiales (acinfinity.com, leído el 2026-11-19):**

| Equipo | Qué dice la fuente | Fuente |
|---|---|---|
| Controller 79 (CTR79P) | 2 tomas de corriente, solo encendido y apagado; 1100 W en total y 10 A; sonda de 12 ft con T, HR y VPD; Bluetooth o WiFi; memoria de respaldo. **Sin puertos UIS ni PWM.** | Ficha y manual `SOT2405X1` |
| Controller 69 Pro (CTR69P) | 4 puertos UIS, PWM de 10 niveles, sensores de T y HR, programa independiente por puerto; incluye dos adaptadores Molex–UIS | Controller 69 Overview |
| Cloudline H4 | Motor EC con PWM y 10 niveles, IP65 (serie H). El manual nombra al Controller 69 Pro (cuatro puertos, solo ventiladores EC) para conectarlo; la ficha lista Controller 63 y 69 Pro. Su control propio conserva el nivel aunque se apague el ventilador | Manual `CLAB2312X1`, ficha del H4 |
| CloudForge T7 | Equipo UIS con cable M–M incluido. Con un Controller 69 Pro conectado, el controlador anula todos los ajustes de a bordo y apaga la pantalla y el tacto del humidificador; la sonda propia no es necesaria. **El manual no dice qué hace al volver la energía.** Advierte no usar la programación de encendido y apagado como único medio de cortar la energía | Manual `CF2409X1` |
| Controller AI+ con CO₂ (CTR89A) | 8 puertos UIS (32 con divisores), WiFi de 2,4 GHz y Bluetooth, programación conservada sin WiFi; modo de IA organizado por planta y etapa de cultivo; hay que instalarlo fuera de la carpa | Ficha y guía `CTR89Q2410X1` |
| Sensor de CO₂ + luz (AC-COS3) del AI+ | Rango 0 a 40.000 ppm, precisión 50 ppm ± 5 %, respuesta 60 s. **Humedad de operación 35 a 60 % RH**, temperatura 0 a 50 °C. Se instala a la altura del follaje y solo cabe uno por controlador. **No documenta compensación de altitud, tecnología del sensor ni calibración** | Ficha y guía `COS2503X1` |

La humedad de operación de los controladores 79 y AI+ es de 35 a 85 % RH. Las cámaras de fructificación de Setas de la Peña operan entre 85 y 95 % RH.

**Documentado después (DOC-0150):** el FAQ del fabricante indica que el CTR69P conserva sus ajustes tras un corte de energía (manual CLOUDWAY, p. 70); la app declara exportación CSV de datos y un historial de disparadores. **No verificado en las fuentes:** comportamiento del T7 y del H4 al volver la energía cuando los gobierna un controlador UIS; si el 69 Pro ejecuta su programa sin WiFi durante horas; si el CSV exportado incluye el nivel o estado de cada puerto; qué hace el T7 al desconectar el cable UIS; precisión de la sonda de T y HR; si el modo de IA ofrece cultivo de hongos; precio de cada modelo en Colombia. No hay API local en ninguno: la única vía remota es la nube de AC Infinity y la app, y las integraciones de Home Assistant de la comunidad se apoyan en esa nube (no son una fuente oficial).

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A. Sin controlador comercial; H4 y T7 en manual hasta comisionar | Cumple DEC-001 y DEC-006 tal como están; cero equipo nuevo | Sin automatización de ventilación ni de humedad en fructificación |
| B. Controller 79 | Tomas con programación independiente, 1100 W, sonda con VPD; útil para cargas de calefacción | **No controla el H4 ni el T7**: sin UIS ni PWM; el H4 y el T7 quedarían solo con corte de energía |
| **C. Controller 69 Pro para H4 y T7** | Cuatro puertos UIS cubren los equipos que ya tienes (dos H4, un T7, uno libre); equipos que el fabricante lista como compatibles; PWM de 10 niveles | Sin CO₂; cerrado, solo app y nube; sin API local |
| D. Controller AI+ con sensor de CO₂ (CTR89A) | Lazo de ventilación por CO₂ en una sola caja; ocho puertos | El sensor de CO₂ queda fuera de su humedad de operación (35 a 60 % RH) dentro de la cámara y no documenta compensación de altitud (Tenjo, 2.600 m): **no es base de un lazo de ventilación sin validación**. IA orientada a plantas |
| E. Interfaz PWM propia desde el ESP32 hacia el H4 | Mantiene todo el lazo en el nodo | Sin interfaz eléctrica verificada: la KB prohíbe inferirla |

**Decisión propuesta:** Opción C, con estos límites:

- **Controlador:** Controller 69 Pro (CTR69P) para el Cloudline H4 y, cuando cumpla sus requisitos, el CloudForge T7. Se instala **fuera** de la cámara húmeda y con la sonda dentro; la HR de operación declarada para los controladores 79 y AI+ (35 a 85 %; la del 69 Pro no se verificó) no cubre el interior de fructificación.
- **ESP32:** sigue siendo la única fuente de datos hacia Setas OS y la referencia independiente de T, HR y CO₂. Setas OS solo lee: no hay camino de escritura hacia el controlador. La sala figura «sin datos del nodo» para lo que gobierne el controlador comercial.
- **Sonda del controlador:** no es referencia de control hasta compararla con el SHT3x y el Inkbird en el mismo aire. Criterio de aceptación del sesgo: el de DEC-003 (menor que ±5 %).
- **CO₂:** no se usa el sensor AC-COS3 dentro de la cámara. El CO₂ lo mide el ESP32; el nivel del H4 se ajusta por decisión del operario a la vista del CO₂ medido, hasta que exista un lazo validado. Esto es una **modificación provisional de DEC-006**: el ciclo inicial de ventilación del H4 sale de la especificación del lote y no se hereda de otra especie ni se fija desde esta decisión.
- **Un controlador por cámara (M4).** El 69 Pro de CLOUDLAB 844 gobierna solo equipos de esa carpa. El segundo queda en reserva hasta una decisión aparte; si se asigna a Martha, gobierna solo equipos de Martha. Ningún controlador mezcla equipos de dos cámaras (CANON §7 y §17).
- **Registro de actuaciones (M1, CANON §7).** Antes de que el controlador gobierne un equipo con bloques dentro debe cumplirse una de estas vías:
  - (a) exportar del 69 Pro el CSV y el historial al menos una vez por semana y anexarlos al registro del lote, después de verificar en banco que el CSV contiene el nivel o estado de cada puerto con fecha y hora;
  - (b) que el ESP32 registre una señal independiente de la actuación (consumo eléctrico del H4 o del T7, o el efecto medido en caudal o HR), con fecha y hora.
  Si ninguna es posible, el H4 y el T7 siguen en manual (opción A).
- **Respaldo manual (M2, CANON §17).** Procedimiento escrito para el cuidador, probado en banco con la sala vacía, por equipo: desconectar el cable UIS; dejar el H4 en su control propio (según su manual conserva el último nivel) y el T7 en sus ajustes de a bordo (verificar en banco que los recupera); nivel o ajuste manual de referencia de la ficha del lote; avisar al propietario. Se guarda en `05_equipment/environmental_control.md`.
- **Cuenta y cambios (M7).** La cuenta de AC Infinity va a nombre del propietario; el cuidador accede como usuario invitado si la app lo permite. Todo cambio de programa se anota en el registro del lote con fecha, puerto, valor anterior y valor nuevo (CANON P-04).
- **Controller 79:** no se compra para esta función. Queda como opción separada para cargas de calefacción por toma, que se decide aparte.
- **Controller AI+ con CO₂:** se reevalúa solo si AC Infinity documenta compensación de altitud y un rango de humedad del sensor que cubra la fructificación, o si se valida en banco con el ESP32 como referencia.

**Lo que esta decisión no cambia:**

- El firmware de CLOUDLAB 844 sigue sin controlar el T7 ni el H4; sus relés y su rótulo de banco no cambian.
- Siguen vigentes los bloqueos de comisionamiento: medir el caudal del H4; calibrar la HR en rango alto y proteger frente al agua antes de automatizar el T7. DEC-003 (H05 descartado) y DEC-002 (SHT3x primario) no cambian.
- Las protecciones físicas independientes (diferencial, termostato de corte, fusible) y la revisión eléctrica previa siguen siendo obligatorias; la programación del controlador no es el único medio de cortar la energía.
- No aprueba consignas, bandas ni niveles de ventilación o de niebla.

**Riesgo aceptado (si se aprueba):** el controlador es un sistema cerrado: Setas OS no lo audita en tiempo real, y una falla del controlador, de la app o del WiFi (solo 2,4 GHz) no genera alarma propia en Setas OS. Se mitiga con el ESP32 como medición independiente, con la alarma de CO₂ y de HR fuera de banda que ya existe en Hoy, con el registro de actuaciones de M1 y con el respaldo manual de M2. No se acepta actuación sin registro: eso lo prohíbe CANON §7.

**Pruebas de banco previas a la instalación:**

1. **Corte de energía.** H4 y T7 gobernados por el controlador, sala vacía, tres repeticiones. Acepta si, al volver la energía, el H4 vuelve a su nivel programado y el T7 a su estado programado o a apagado; nunca a máximo sin consigna.
2. **Sonda.** Sonda del controlador frente a SHT3x e Inkbird en el mismo aire. Acepta si el sesgo de HR es menor de ±5 % (DEC-003) y el de T está dentro de la tolerancia que fije la ficha del lote.
3. **Sin conexión.** WiFi desconectado durante 24 h. Acepta si el controlador conserva y ejecuta su programa y el registro se recupera al reconectar. Medir además el alcance del WiFi de 2,4 GHz en el sitio.
4. **Caudal** del H4 por nivel (ya era un requisito).
5. **Registro (M1).** Exportar el CSV tras las pruebas 1–3. Acepta la vía (a) si cada cambio de nivel o estado de puerto aparece con fecha y hora; si no, se implementa la vía (b) o los equipos siguen en manual.
6. **Respaldo manual (M2).** El cuidador ejecuta el procedimiento escrito sin ayuda remota. Acepta si cada equipo queda en el estado de referencia en menos de 10 minutos.

**Justificación:** P-02 (simplicidad) y §16 del CANON. El 69 Pro es el único controlador evaluado que gobierna el H4 y el T7 con equipos que el fabricante declara compatibles, sin inventar una interfaz que la KB prohíbe inferir. El CO₂ es el criterio biológico de DEC-006, y el único sensor de CO₂ de ese fabricante opera por debajo de la humedad de una cámara de fructificación; por eso el CO₂ queda en el ESP32 y la ventilación por CO₂ queda como decisión del operario y no como lazo automático.

**Criterio de revisión:** si el sesgo de la sonda supera ±5 %, si el H4 o el T7 no retoman un estado seguro tras una falla de energía, si el controlador no conserva su programación sin WiFi, si falta una semana de registro de actuaciones, o si el controlador falla más de una vez por mes (criterio de DEC-006). Revisión obligatoria 60 días después del comisionamiento (M6): la fecha de comisionamiento se anota en `CURRENT_OPERATIONS.md` y en `metadata/equipment.yaml`, y el vencimiento en `09_research/unresolved_questions.md` (I10).

**Documentos afectados:** `DECISIONS.md` (DEC-006, enmienda provisional), `05_equipment/environmental_control.md` (respaldo manual), `05_equipment/plan_ha_v1.md`, `FARM_BRAIN.md`, `CURRENT_OPERATIONS.md`, `09_research/unresolved_questions.md` (I10), `metadata/equipment.yaml` (registrar las dos unidades con modelo y número de serie al identificarlas). Auditoría: DOC-0156.

---

## DEC-026 — Gobierno de agentes simplificado: un contrato, vía rápida para correcciones verificables y parámetros piloto

**Fecha:** 2026-11-19
**Estado:** Activa
**Área:** Arquitectura / Gobernanza

**Problema:** Editar un parámetro exigía cargar seis documentos de gobierno (`AGENTS.md`, `CLAUDE.md`, `knowledge_base/AGENTS.md`, CANON, `AI_AGENT_PROTOCOL.md`, `EDITORIAL_GUIDELINES.md`) que se remitían entre sí. Corregir un DOI o un valor mal transcrito pedía la misma autorización previa que cambiar una consigna de cultivo. En preproducción, sin cepas caracterizadas ni datos de campo, no había un lugar reglado para probar valores antes de hacerlos canónicos. Al mismo tiempo, fichas como la de *P. eryngii* incumplían las reglas de lenguaje y evidencia vigentes («óptimo», ★★★★★ sobre dos libros, «formulaciones validadas» sin validación).

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Mantener las reglas y aplicarlas con más rigor | Sin cambios de gobierno | El costo de cumplimiento sigue alto y desigual; las fichas que incumplen siguen igual |
| Consolidar las reglas operativas en los dos `AGENTS.md`, crear una vía rápida para correcciones verificables y un estado «piloto» con vencimiento | Menos lectura obligatoria; correcciones con fuente pasan por revisión de PR; los ensayos tienen un lugar con fecha de revisión | Los documentos de referencia pueden quedar desactualizados respecto a las reglas operativas |

**Decisión:**

- `AGENTS.md` (raíz) y `knowledge_base/AGENTS.md` son las reglas operativas de agentes. `AI_AGENT_PROTOCOL.md` y `EDITORIAL_GUIDELINES.md` pasan a material de referencia: no son lectura obligatoria y no prevalecen sobre esos dos archivos. `CLAUDE.md` conserva solo lo específico de Claude Code.
- Nueva clase de cambio «corrección verificable»: restaura lo que dice una fuente ya citada o corrige un error comprobable (metadatos, DOI, unidades, aritmética, transcripción), o retira lenguaje que las reglas de evidencia prohíben sin cambiar el valor. Solo requiere revisión del PR con fuente, valor anterior y nuevo. No cubre cambiar la fuente de un valor, un rango operativo ni una consigna de la app.
- Nuevo estado «parámetro piloto»: valor en prueba en Tenjo, registrado fuera de las tablas canónicas, con fuente o razonamiento, nivel de evidencia, fecha de inicio, revisión a 90 días como máximo y criterio de promoción o retiro. Vencido sin revisión, queda inactivo. Promoverlo a canónico sigue requiriendo autorización explícita.
- Las auditorías aplican directamente las correcciones editoriales y verificables, y reportan el resto.
- Primera aplicación: limpieza de `01_species/pleurotus_eryngii.md` como corrección verificable (lenguaje, nivel de evidencia y la cita de Ryu et al. 2005; ningún valor cambia).

**Lo que esta decisión no cambia:** el CANON, los invariantes científicos de `AGENTS.md` §4, la autoridad humana sobre merge, compras, credenciales y la cámara, ni ningún parámetro biológico.

**Justificación:** P-02 (simplicidad) y CANON §18, que ya admite adopción provisional etiquetada. Un régimen que cuesta lo mismo para una errata que para una consigna incentiva no corregir; un piloto sin vencimiento se vuelve canon por inercia.

**Criterio de revisión:** si una «corrección verificable» introduce un error que llega a una consigna o a la app, o si un parámetro piloto se usa vencido, se reevalúa la vía rápida. Revisión junto con el CANON el 2026-12-29.

**Documentos afectados:** `../AGENTS.md`, `../CLAUDE.md`, `AGENTS.md`, `00_project/AI_AGENT_PROTOCOL.md`, `00_project/EDITORIAL_GUIDELINES.md`, `01_species/pleurotus_eryngii.md`, `CHANGELOG.md`.

---

## DEC-027 — INDEX.yaml como artefacto híbrido, generador en sitio y verificación en CI

**Fecha:** 2026-11-19
**Estado:** Activa
**Área:** Arquitectura de conocimiento / Meta

**Problema:** DEC-011 declaró `INDEX.yaml` infraestructura generada y descartó para siempre su mantenimiento manual. En la práctica el catálogo se pobló y curó a mano (149 entradas con `authority`, `canonical`, `topics`, `keywords` y relaciones que no tienen origen en frontmatter), y el generador existente lo reescribía completo, borrando esos campos. Ni la especificación (`INDEX_GENERATION_SPEC.md` v1.1) ni la decisión describían el sistema real.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Cumplir DEC-011: regeneración completa desde frontmatter | Una sola fuente por dato | Pierde los campos curados, que no tienen origen alternativo; exige añadir campos nuevos de frontmatter a ~150 documentos |
| Modelo híbrido: el generador mantiene en sitio los campos con origen en frontmatter y añade entradas nuevas; los campos de juicio se curan en `INDEX.yaml` con revisión de PR | Conserva el trabajo curado; detecta en CI documentos sin indexar o movidos | Dos tipos de campo con reglas distintas; los campos curados pueden desactualizarse |

**Decisión:** modelo híbrido.

- `scripts/generate_index.py` edita `INDEX.yaml` en sitio: actualiza `title` y `path` desde el frontmatter, añade entradas para documentos nuevos con `# PENDING REVIEW` y `null` en lo que no puede derivar, reporta archivos desaparecidos sin borrarlos y aborta si fuera a perder o duplicar entradas.
- `authority`, `canonical`, `topics`, `keywords`, `depends_on` e `implemented_by` son campos curados: se editan en `INDEX.yaml` y se revisan en el PR. El generador no los sobrescribe.
- `category` y `confidence` vienen del frontmatter del documento, que manda: el generador los sincroniza y normaliza al vocabulario del esquema (`very_high` → `high`, mayúsculas → minúsculas); los valores que no puede normalizar (`N/A`, `mixed`) se reportan sin tocar el índice.
- CI ejecuta `generate_index.py --check` en `scripts/quality/run.sh`: un documento nuevo o movido sin indexar hace fallar el gate hasta regenerar y commitear.
- `INDEX_GENERATION_SPEC.md` pasa a v1.2 con una nota de estado que prevalece sobre las secciones que describían la regeneración completa.

**Lo que esta decisión no cambia:** el vocabulario y el esquema de `INDEX.yaml`, CANON §14 ni la prohibición de inferir autoridad: los campos que el generador no puede derivar quedan en `null` hasta que una persona los cure.

**Justificación:** P-02 y P-04. Un generador que destruye el catálogo no es infraestructura; un catálogo sin verificación se desactualiza en silencio. El modelo híbrido automatiza lo derivable y deja visible, en CI, lo que falta curar.

**Criterio de revisión:** si las entradas `PENDING REVIEW` se acumulan más de 30 días sin curar, o si un campo curado contradice al documento de origen en una auditoría, se reevalúa mover ese campo a frontmatter.

**Documentos afectados:** `INDEX.yaml`, `00_project/INDEX_GENERATION_SPEC.md`, `../scripts/generate_index.py`, `../scripts/quality/run.sh`, `../scripts/quality/check_generate_index.py`, `CHANGELOG.md`.

---

## DEC-028 — CANON v1.5: umbrales de éxito pendientes, estado dinámico según §14.2 y README_MCP sin precedencia propia

**Fecha:** 2026-11-28
**Estado:** Activa
**Área:** Arquitectura / Gobernanza

**Problema:** La auditoría del KB del 2026-11-28 (`../docs/audits/kb_audit_2026-11-28.md`) encontró tres contradicciones de gobierno:
- CANON §13 fijaba EB ≥80 %, contaminación ≤10 % y grado A ≥80 %, pero `06_operations/quality_control.md` y `metadata/kpis.yaml` los declaran pendientes hasta tener evidencia piloto. Además, ningún dato de shiitake del KB alcanza EB 80 % (T2 57,6 %; Holgado 40–51 %).
- CANON §10 guardaba el estado dinámico «exclusivamente» en `FARM_BRAIN.md`, omitiendo `CURRENT_OPERATIONS.md`, que §14.2 pone primero.
- `README_MCP.md`, el documento que se sirve a los clientes MCP, ordenaba «cargar siempre FARM_BRAIN primero y no cargar más» y definía su propio orden de autoridad, con FARM_BRAIN en primer lugar. Eso contradice §14.2–14.3, que dicen que el estado operacional nunca prevalece sobre lo normativo y que ningún otro documento puede reformular la precedencia, y contradice el contrato de agentes de DEC-026.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Mantener los valores de §13 y aprobar los umbrales en quality_control | Metas visibles desde ya | Fija umbrales biológicos sin datos locales; EB ≥80 % no tiene respaldo para shiitake |
| §13 remite al estado pendiente de quality_control/kpis.yaml; §10 remite a §14.2; README_MCP remite a AGENTS.md y CANON §14 | Una sola fuente por dato y sin precedencia paralela | §13 deja de mostrar cifras objetivo hasta que haya piloto |

**Decisión:**
- CANON §13: los umbrales de EB, contaminación y grado A pasan a «Pending — approved after local pilot evidence». Rige el estado de `quality_control.md` y `kpis.yaml`. Las métricas no biológicas (uptime de sensores, trazabilidad, FAE, crecimiento de conocimiento) no cambian.
- CANON §10: el estado dinámico vive en los documentos de Estado Operacional de §14.2.
- `README_MCP.md`: la regla de carga es `AGENTS.md` y luego lo que la pregunta necesite; se retira su lista de autoridad y remite a CANON §14.
- CANON pasa a v1.5.

**Lo que esta decisión no cambia:** el orden de §14.1/§14.2, ningún parámetro biológico ni ninguna consigna de la app.

**Justificación:** CANON §14.3 (fuente única de precedencia), AGENTS.md «Evidence and authority» y CANON §18 (sin umbrales sin evidencia).

**Criterio de revisión:** cuando existan al menos dos ciclos piloto trazables de shiitake, aprobar los umbrales de §13 en `quality_control.md` mediante una nueva DEC. Revisión junto con el CANON el 2026-12-29.

**Documentos afectados:** `SETAS_DE_LA_PENA_CANON.md`, `README_MCP.md`, `CHANGELOG.md`.

---

## DEC-029 — Migración única de los IDs de equipo a ENV-/SNS-/EQ-####

**Fecha:** 2026-11-28
**Estado:** Activa
**Área:** Arquitectura / Identificadores

**Problema:** Los 50 IDs de `metadata/equipment.yaml` (p. ej. `EQ-CHAMBER-MARTHA-001`, `EQ-SENSOR-SCD30-OWNER-20261111`) codifican nombres y fechas, contra `IDENTIFIER_STANDARD.md` §4.2 y §11.4, y usan EQ para cámaras y sensores, que según §5.4 llevan ENV y SNS. El chequeo de `check_repository.py` que debía detectarlo no iteraba nada. El mismo estándar declara los IDs inmutables (§11.2), así que cualquier salida exige una decisión.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Conservar los IDs actuales como legado y exigir el formato solo a equipos nuevos | No cambia ninguna referencia | El registro queda con dos formatos para siempre; el chequeo necesita una lista de excepciones |
| Migración única con `legacy_id` y los prefijos de §5.4 | Registro conforme antes de producción; el ID anterior queda trazable | Excepción puntual a §11.2; hay que actualizar las referencias vivas |
| Migración única, todo con prefijo EQ | Más simple | No sigue el registro de prefijos §5.4 |

**Decisión:** migración única con `legacy_id` (elegida por Sebastián el 2026-11-28), con estas reglas:
- Cámaras y carpas pasan a `ENV-####`, sensores a `SNS-####` y el resto del equipo a `EQ-####`.
- Se conservan los números que versiones anteriores del repo ya habían citado para el mismo objeto: CLOUDLAB 844 → ENV-0001, Martha → ENV-0002, T7 → EQ-0001, H05 → EQ-0002, H4 → EQ-0003, ESP32 → EQ-0005, TICONN → EQ-0008, SHT3x → SNS-0001, SCD30 → SNS-0003, Inkbird → SNS-0005.
- Los números citados antes para otras unidades no se reasignan: EQ-0004, 0006, 0007 y 0009, y SNS-0002, 0004 y 0006.
- El resto se numera en el orden del registro.
- El ID anterior queda en `legacy_id`.
- Se actualizan las referencias vivas: `hardware-design.json`, el apéndice de registro de telemetría, el registro visual del autoclave y la asignación de sensores.
- Los registros históricos (CHANGELOG, especificaciones fechadas, manifiesto de ilustraciones, informe de auditoría) conservan el ID anterior.
- `check_repository.py` pasa a bloquear IDs fuera de `PREFIX-####`, `legacy_id` duplicados y `legacy_id` reutilizados como ID vigente.

**Condición verificada:** según Sebastián, ningún ID está impreso en etiquetas, QR ni registros fuera del repo; hay 0 lotes de producción.

**Lo que esta decisión no cambia:** el resto de §11 de `IDENTIFIER_STANDARD.md`, los IDs `EXC-` y `REC-` del registro (fuera de alcance) ni ningún dato de equipo distinto del ID.

**Justificación:** P-04 (trazabilidad) e `IDENTIFIER_STANDARD.md` §4. Migrar antes de producción cuesta lo mínimo; después, cada lote, etiqueta y gemelo digital dependería de IDs no conformes.

**Criterio de revisión:** si aparece una etiqueta o un registro externo con un ID anterior, se resuelve por `legacy_id`; no se reabre la migración.

**Documentos afectados:** `metadata/equipment.yaml`, `00_project/IDENTIFIER_STANDARD.md` (v1.2, §11.2.1), `05_equipment/visual_records/autoclave_all_american_1941x_2026-07-14.md`, `05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md`, `../field-os-simulador/setas-os/telemetry-publisher/hardware-design.json`, `../field-os-simulador/setas-os/telemetry-publisher/hardware-registry-appendix.md`, `../scripts/quality/check_repository.py`, `CHANGELOG.md`.

---

## DEC-030 — Código de lote: el formato que genera Setas OS, como excepción registrada

**Fecha:** 2026-11-28
**Estado:** Activa
**Área:** Trazabilidad / Identificadores

**Problema:** Había tres formatos de lote. `06_operations/batch_tracking.md`, `06_operations/operational_commissioning.md` y `08_brand/packaging.md` especificaban `AAAA-MM-SP-NNN` (p. ej. `2026-09-LE-001`); Setas OS genera `SDP-AAMMDD-ESP-Rnn` (`simulador-app.jsx`, `sugerirCodigoLote`) y con ese código se imprimen las etiquetas, se resuelve el QR por prefijo y se publica la trazabilidad (`public_lotes/{codigo}`); `IDENTIFIER_STANDARD.md` exige `PREFIX-XXXX` sin atributos codificados (§4.2, §11.4). El lote 1 recibirá el código que genere la app, y después la regla de no reasignación (§11.3) lo vuelve permanente. Revisión DOC-0152, hallazgo IS-2.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| `BT-NNNN` del estándar | Cumple §4 y §11.4 | Exige un contador global único entre dispositivos que trabajan sin conexión; cambia el generador, las etiquetas, el QR y la trazabilidad pública antes del lote 1; el operario pierde la lectura directa de fecha y especie |
| Mantener `AAAA-MM-SP-NNN` de la KB | Sin cambio documental | No es lo que la app genera; obligaría a cambiar la app igualmente |
| Adoptar `SDP-AAMMDD-ESP-Rnn` de la app como código de lote y registrarlo como excepción a §11.4 | Una sola fuente (la app) sin cambiar el formato; el código ya existe en etiquetas, QR y trazabilidad pública | Codifica fecha y especie; requiere regla para corregir un atributo sin renombrar |

**Decisión:** tercera opción.

- **Dos capas.** El identificador del registro es el `id` interno de Setas OS (`BIT_<milisegundos>`): opaco, inmutable, nunca se muestra. El **código de lote** (`codigo`) es la etiqueta humana: `SDP-AAMMDD-ESP-Rnn`.
  - `SDP`: prefijo fijo de Setas de la Peña.
  - `AAMMDD`: fecha de inoculación.
  - `ESP`: código de especie de Setas OS (`SHI` shiitake, `MEL` melena de león, `OST`/`OBL` orellana gris/blanca, `ROS` *P. djamor*, `ERY` *P. eryngii*, `REI` reishi; `EXP` si la especie no tiene código).
  - `Rnn`: número secuencial del lote, mínimo dos dígitos.
- **Bolsa/bloque:** `<código de lote>-Bnn` (número de bolsa dentro del lote, mínimo dos dígitos), como genera la app.
- **Excepción a §11.4.** Fecha de inoculación y especie son hechos fijados en la inoculación. Si después se corrige alguno (fecha mal registrada, especie mal identificada), el código **no se renombra**: la corrección va al registro con fecha y motivo, igual que cualquier dato de un identificador permanente (§11.2–11.3).
- **Unicidad.** El código es único en toda la bitácora. `AAMMDD` es la fecha de inoculación en America/Bogota; `Rnn` es el máximo de los lotes vivos y de los códigos retirados más uno; el código de un lote borrado se retira y no se reutiliza; al guardar se rechaza un código ya usado o retirado. Dos equipos sin conexión pueden calcular el mismo `Rnn`: el duplicado se detecta al sincronizar, conserva el código el lote creado primero y resolver el resto es decisión de Dirección. Implementado en Setas OS (`field-os-simulador/setas-os/ARCHITECTURE.md`, «Código de lote entre equipos»; `bitacora-model.js`, `lot-code.test.js`). Regla operativa: crear lotes desde un solo equipo o con conexión.

**Lo que esta decisión no cambia:** el registro de prefijos de `IDENTIFIER_STANDARD.md` §5, el formato `DEC-NNN` ni otros identificadores.

**Justificación:** P-02 (simplicidad) y CANON §12, Prioridad 2 (integridad de datos): un solo formato, el que el sistema ya imprime y resuelve, evita que el lote 1 nazca con dos códigos. La permanencia del identificador la garantiza el `id` interno; la del código, la regla de no renombrar.

**Criterio de revisión:** si aparece un código de lote duplicado, o si la trazabilidad pública necesita un identificador que no revele fecha ni especie, se reevalúa `BT-NNNN`.

**Documentos afectados:** `06_operations/batch_tracking.md`, `06_operations/operational_commissioning.md`, `08_brand/packaging.md`, `LESSONS_LEARNED.md`, `00_project/IDENTIFIER_STANDARD.md`, `../field-os-simulador/setas-os/` (comentarios y mensajes que citaban DEC-028), `00_project/ROADMAP.md`, `INDEX.yaml`, `CHANGELOG.md`.

---

## DEC-031 — CANON v1.6: los dos `AGENTS.md` entran en la precedencia; estado de arquitectura al día

**Fecha:** 2026-11-28
**Estado:** Activa
**Área:** Arquitectura / Gobernanza

**Problema:** CANON §14.1 pone en el nivel 2 a `EDITORIAL_GUIDELINES.md` y `AI_AGENT_PROTOCOL.md`, por encima de `DECISIONS.md`, y no menciona `AGENTS.md` ni `knowledge_base/AGENTS.md`. DEC-026 hizo de esos dos `AGENTS.md` las reglas operativas de agentes y subordinó a ellos los otros dos documentos, pero declaró que no cambiaba el CANON. Un agente que siga §14.1 al pie de la letra aplica el orden contrario a DEC-026. Además, `ARCHITECTURE_STATUS.md`, `ROADMAP.md` y `CROSS_REFERENCE_STANDARD.md` describen `INDEX.yaml` como solo esquema, cuando DEC-027 lo dejó poblado, generado en sitio y verificado en CI. Revisión DOC-0152, §3 y hallazgos AS-1 a AS-3, RM-1, RM-2 y XR-1.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Añadir los dos `AGENTS.md` al nivel 2 de §14.1, primeros, y marcar los dos documentos de referencia | Cambio mínimo en el CANON; resuelve la contradicción ya | El CANON sigue listando la membresía de niveles |
| Mover la membresía de niveles a `REPOSITORY_MAP.md` (deuda de `ROADMAP.md`) | Menos cambios futuros al CANON | Cambio estructural mayor; conviene evaluarlo en la revisión del 2026-12-29, no antes |

**Decisión:** primera opción.

- CANON pasa a v1.6. En §14.1 nivel 2, `AGENTS.md` (raíz) y `knowledge_base/AGENTS.md` encabezan la lista; `EDITORIAL_GUIDELINES.md` y `AI_AGENT_PROTOCOL.md` quedan marcados como material de referencia subordinado a ellos (DEC-026). Nada más cambia en el CANON.
- `ARCHITECTURE_STATUS.md`, `ROADMAP.md` y `CROSS_REFERENCE_STANDARD.md` §4 y §6 se corrigen para reflejar DEC-024, DEC-026, DEC-027 y DEC-029.

**Lo que esta decisión no cambia:** el orden de los niveles, el resto de §14, los principios, ningún parámetro ni lo que DEC-028 cambió en la v1.5. La revisión programada del CANON del 2026-12-29 sigue en pie y puede retomar la segunda opción.

**Justificación:** CANON §14.3 hace de §14 la única fuente de precedencia; si contradice una decisión vigente, la fuente única deja de serlo. §21 admite la revisión porque el texto está en conflicto con la realidad del proyecto.

**Criterio de revisión:** revisión del CANON del 2026-12-29; o si un tercer archivo de reglas de agentes entra al repositorio.

**Documentos afectados:** `SETAS_DE_LA_PENA_CANON.md`, `00_project/ARCHITECTURE_STATUS.md`, `00_project/ROADMAP.md`, `00_project/CROSS_REFERENCE_STANDARD.md`, `00_project/SYSTEM_MAP.md`, `CHANGELOG.md`.

---

## DEC-032 — Hallazgos pendientes de la revisión de `00_project/` (DOC-0152)

**Fecha:** 2026-11-30
**Estado:** Activa
**Área:** Arquitectura / Gobernanza / Identificadores

**Problema:** La revisión DOC-0152 dejó abiertos 19 hallazgos después de DEC-030 y DEC-031. Los de más peso: el Sistema 2 de evidencia operativa figuraba como una carpeta `operations/` «por instanciar», cuando Setas OS ya guarda lotes, bolsas, cosechas y telemetría; `IDENTIFIER_STANDARD.md` §11.6 declaraba inválidos 34 `document_id` en uso y dos documentos no tenían ninguno; `DEC-NNN` contradecía el formato de cuatro dígitos; las reglas de referencias y de frontmatter se contradecían entre `EDITORIAL_GUIDELINES.md`, `CROSS_REFERENCE_STANDARD.md` y el esquema de `INDEX.yaml`.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Renumerar los `document_id` y las decisiones al formato del estándar | Un solo formato | Viola la permanencia (§11.2) y rompe referencias en commits, PR y documentos |
| Registrar lo existente como heredado y exigir el formato desde ahora | Cumple §11.2–11.3; no rompe nada | El registro arrastra formatos heredados |
| Mantener `operations/` como plan | Sin cambio | Describe un sistema que no existe y omite el que sí |
| Declarar Setas OS como Sistema 2 | Describe la realidad | Ata la arquitectura a una aplicación; las fotos solo quedan en el dispositivo |

**Decisión:**

- **Sistema 2 = Setas OS.** La evidencia operativa primaria (lotes, bolsas, cosechas, inventario, eventos de cultivo) vive en la bitácora de Setas OS, sincronizada en Firestore (`field-os-simulador/setas-os/firebase/bitacora-sync.js`, ADR-0009), y la telemetría en `telemetria_salas` vía Home Assistant/ESPHome (DEC-001). No se crea una carpeta `operations/`. Las fotos de bolsa no se respaldan en la nube: un registro que dependa de una foto debe exportarla. `KNOWLEDGE_ARCHITECTURE.md`, `SYSTEM_FLOW.md` y `ROADMAP.md` lo reflejan. La redacción de CANON §14.2 punto 3 («Batch records (`06_operations/batch_tracking.md` entries)») se ajusta en la revisión del CANON del 2026-12-29.
- **Identificadores de documento.** Los 34 `document_id` anteriores a esta decisión que no siguen `DOC-####` quedan registrados como heredados en `IDENTIFIER_STANDARD.md` §5.6: válidos, permanentes, sin reasignar. Todo documento nuevo usa `DOC-####`. Los dos documentos sin identificador («pendiente») reciben `DOC-0153` y `DOC-0154`. Se registran los prefijos `ARK` (entrada de conocimiento de investigación activa), `OAP` (protocolo operativo de IA) y `TMP` (plantilla operativa).
- **`DEC-NNN`.** Las decisiones conservan tres dígitos; queda como excepción registrada en §11.8.
- **Referencias.** Las rutas de `related_documents` y de los enlaces Markdown son relativas al documento que las contiene; se admiten enlaces `[texto](ruta)` además de la referencia en backticks; se retira `[[...]]`.
- **`EDITORIAL_GUIDELINES.md`:** `status` y `confidence` pasan a obligatorios como en el esquema de `INDEX.yaml`; los cambios estructurales se registran en `CHANGELOG.md`, no en `FARM_BRAIN.md`; las clases de cambio remiten a `knowledge_base/AGENTS.md`; el disparador de revisión de SOP deja de usar «BE <80 %» y remite a los umbrales aprobados (CANON §13, DEC-028).
- **`ARCHITECTURE_STATUS.md`:** los porcentajes de madurez se sustituyen por estado y evidencia; se listan los precedentes de cambio arquitectónico.

**Lo que esta decisión no cambia:** ningún `document_id` ni número de decisión existente, el CANON, ni ningún parámetro o código de Setas OS.

**Justificación:** P-02 (simplicidad) y P-04 (documentación como infraestructura). Un estándar que invalida lo que el repositorio usa a diario deja de regir; registrar lo heredado conserva la permanencia sin romper referencias. Describir el Sistema 2 que existe evita que un agente busque evidencia en una carpeta vacía.

**Criterio de revisión:** si la evidencia operativa sale de Setas OS (otra base de datos, exportación periódica al repositorio), o si aparece un `document_id` nuevo fuera de `DOC-####`.

**Documentos afectados:** `00_project/ARCHITECTURE_STATUS.md`, `00_project/ROADMAP.md`, `00_project/CROSS_REFERENCE_STANDARD.md`, `00_project/EDITORIAL_GUIDELINES.md`, `00_project/KNOWLEDGE_ARCHITECTURE.md`, `00_project/IDENTIFIER_STANDARD.md`, `00_project/SYSTEM_FLOW.md`, `09_research/intake/precios_competitivos_shiitake_melena_2026-11-09.md`, `09_research/intake/extraction_factors_verificacion_2026-11-13.md`, `09_research/revision_estandares_00_project_2026-11-28.md`, `CHANGELOG.md`.

---

## DEC-033 — Lote 1 de shiitake: piloto de 30 bloques de 2,0 kg con la receta Monte Jongas y 10 % de spawn

**Fecha:** 2026-12-01
**Estado:** Activa — aprobada por el propietario el 2026-12-01
**Área:** Producción / Piloto

**Problema:** Había dos definiciones del primer lote que se contradecían: la especificación DOC-0122 y el protocolo DOC-0123 describían un piloto de 30 bloques de 2,0 kg con 5 % de spawn de grano y sin formulación aprobada; la receta DOC-0127 y el SOP DOC-0128 describían un microlote de 4 bolsas de 2,5 kg con 10 % de spawn. Ninguno estaba aprobado, y el lote 1 no puede arrancar con dos recetas ni con la especificación sin aprobar (compuerta 10 de DOC-0123).

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Microlote de 4 bolsas primero | Menos masa y riesgo; cabe en una carga del 1941X | Retrasa el ensayo de la incubadora y la caracterización térmica a escala |
| Piloto de 30 bloques de 2,0 kg | Ensaya la incubadora a escala y da 30 réplicas para caracterizar la cepa no identificada | Más ciclos de autoclave; más masa en riesgo si falla la esterilización |

**Decisión:** piloto de 30 bloques.

- **Escala:** 30 bloques de 2,0 kg de sustrato antes de inocular.
- **Formulación:** la de DOC-0127 v1: pellets de madera dura 80 % + salvado de trigo 20 % (base seca), Ca(OH)₂ 1 % sobre la base seca y 60 % de humedad base húmeda.
- **Spawn:** 10 % del peso húmedo del sustrato antes de inocular (200 g por bloque; 2,2 kg por bloque inoculado). Está por encima del rango de 2–7,5 % que citan las fuentes de `03_spawn/grain_spawn.md`: se acepta para acortar la colonización en un lote con cepa no identificada.
- **Incubación:** aire a 22 °C con histéresis de 0,5 °C, como parámetro piloto, dentro del rango de diseño de 20–24 °C, con alarma de aire a 28 °C.
- La especificación aprobada es DOC-0122 v2.
- El microlote de 4 bolsas no se ejecuta como lote 1; DOC-0128 sirve como procedimiento de preparación, con las cantidades recalculadas para 2,0 kg.

**Lo que esta decisión no cambia:** las compuertas de DOC-0123 y de DOC-0128 (spawn trazable, ciclo térmico validado para la carga de bloques de 2,0 kg, pH), la restricción de `FARM_BRAIN.md` sobre bloques suplementados mientras falten los registros del 1941X, DEC-019 ni DEC-023. El firmware sigue rotulado banco de pruebas hasta pasar `esphome/PROTOCOLO_BANCO_INCUBADORA_AIRE.md`.

**Riesgo aceptado:** dosis de spawn por encima del rango de las fuentes, y banda de incubación sin cepa identificada. Se compensa midiendo colonización, contaminación y temperatura de aire por bloque, y con la revisión del parámetro piloto.

**Justificación:** CANON §18 (cambio provisional sin línea base, etiquetado como tal) y `knowledge_base/AGENTS.md` (parámetros piloto). Una sola receta y una sola dosis por lote conservan la interpretación causal (P-08).

**Criterio de revisión:** al cerrar la incubación del lote 1, o antes del 2027-03-01 (90 días, regla de parámetros piloto), lo que ocurra primero; antes si la contaminación supera la mitad de los bloques o si la alarma de aire se dispara de forma repetida.

**Documentos afectados:** `06_operations/lote1_shiitake_especificacion_ambiental.md` (v2), `06_operations/piloto_shiitake_incubacion_protocolo.md`, `02_substrates/shiitake_pellets_microlote_receta_v1.md`, `06_operations/shiitake_microlote_pellets_sop_v1.md`, `CURRENT_OPERATIONS.md`, `FARM_BRAIN.md`, `CHANGELOG.md`.

---

## DEC-034 — Simplificación del piloto de 30 bolsas e incubadora

**Fecha:** 2026-12-01
**Estado:** Propuesta para aprobación del propietario mediante revisión de este PR; dirección solicitada explícitamente el 2026-12-01. No equivale a evidencia de campo.
**Área:** Producción / Automatización / Piloto

**Problema:** DEC-033 fija 30 bolsas, pero DEC-023 limita la excepción de instrumentación y DOC-0123 impone duraciones y mediciones diseñadas para una calificación más amplia. La auditoría detectó acceso directo al relé, interbloqueo incompleto, SCD30 innecesario para incubación, latencia F-04, duplicación documental y pseudorreplicación (C-02). El propietario solicita un piloto práctico basado en Monte Jongas, con comisionamiento y montaje proporcionales.

**Alternativas:** mantener campaña completa previa (más evidencia, mayor esfuerzo); aceptar 30 bolsas sin evidencia de seguridad (descartada); conservar 30 bolsas y reducir instrumentación, pruebas repetidas y registros, sin suprimir comprobaciones críticas (propuesta).

**Decisión propuesta:** DOC-0162, ficha operativa única. Conserva DEC-033 (30 × 2 kg, 10 % spawn, receta DOC-0127, aire 22 °C, histéresis 0,5 °C, alarma >28 °C) y DEC-019. Revisión específica de DEC-023: para 30 bolsas, aire continuo, Inkbird independiente y una sola medición independiente de núcleo testigo, apta y trazable, sin integrar cuatro DS18B20 ni mapa fijo al ESP32; no se libera una carga simultánea no observada. El dato de núcleo externo no es telemetría del nodo. Mantener protecciones independientes y revisión eléctrica. Control local mínimo, relé y termostato internos, permiso de operador, tacómetro, SHT45 y registro; retirar SCD30 de esta incubadora. No añadir automatizaciones de HR/CO₂, nueva potencia o infraestructura central.

**Comisionamiento proporcional:** aceptar evidencia existente, reducir duraciones fijas a condiciones representativas (una noche de frío, máximos diurnos y carga equivalente, repetir por desvíos). G1–G4 conservan evidencia y revisión del responsable antes de liberación, sin repetir registros ya demostrados; G2 requiere penetración en producto, indicador apropiado y revisión técnica de carga. El número de corridas, controles y duración se justifica por riesgo y evidencia; las metas candidatas de PQ-1 no se convierten en requisitos universales ni se relajan los límites del fabricante. G5 y calificación industrial completa se resuelven antes de escala comercial. No improvisar equipo a presión o potencia. F-04: muestreo aire 5 s, timeout 30 s, chequeo 5 s; objetivo de banco ≤15 s desde cruce físico, medir también detección→contacto y fallo de sensor ≤40 s desde última lectura válida; corte independiente. Las latencias se prueban, no se infieren como resultado.

**C-02:** 30 unidades observadas, agrupadas por fecha, ciclo térmico y posición; una unidad ambiental, sin afirmar independencia estadística. **CQ07:** retirar la contradicción resuelta por DEC-028, sin cuota ficticia de grado A; indicadores descriptivos y criterios del comprador cuando existan.

**Justificación:** simplicidad y trazabilidad (CANON P-02, P-04), aprendizaje proporcional sin relajar seguridad. No modifica bandas de fructificación, definición de BE, parámetros de otras especies ni CANON.

**Criterio de revisión:** primera carga real, anomalía térmica/microbiológica, cambio de carga/configuración o fecha límite 2027-03-01. No escalar por un solo ciclo.

**Documentos afectados:** DOC-0162, DOC-0122, DOC-0123, DOC-0127/0128, quality_control, operational_commissioning, registro de preguntas, estado operacional, firmware y pruebas.

---

## DEC-035 — Autonomía para auditoría transversal y mantenimiento de evidencia

**Fecha:** 2026-12-14
**Estado:** Activa al integrarse en main
**Área:** Gobernanza documental

**Problema.** El usuario pidió ampliar la auditoría y flexibilizar la edición de la KB. DEC-026 cubría la transcripción desde una fuente existente, pero dejaba ambigua la incorporación de referencias para afirmaciones descriptivas. La auditoría de Setas OS sobre `64d9c321` encontró 17 entradas exclusivas de la aplicación aun sin discrepancias numéricas reales detectadas por el comparador. La ausencia de contraparte exige investigar su alcance antes de cambiar valores.

**Alternativas evaluadas.** Mantener la revisión por corrección individual conserva trazabilidad con mayor coste de coordinación. Delegar el mantenimiento documental por grupo de afirmaciones permite revisar todas sus dependencias en una sola entrega. Delegar también las decisiones operativas permitiría cambiar consignas sin evidencia local suficiente.

**Decisión y justificación.** Se adopta la segunda opción. Se amplía DEC-026 mediante la clase de mantenimiento de evidencia definida en `AGENTS.md` de la KB. El agente puede resolver incoherencias documentales y ampliar el respaldo de afirmaciones descriptivas con fuentes comprobadas. La revisión del PR conserva el historial de cambios y el control humano sobre decisiones de producción. Se mantiene la precedencia del CANON §14.

**Criterio de revisión.** En las próximas tres auditorías, registrar correcciones aplicadas, conflictos abiertos y cambios revertidos por falta de soporte. Revisar de inmediato si una corrección documental altera una consigna o atribuye una medición inexistente.

**Documentos afectados.** `../AGENTS.md`, `AGENTS.md`, `DECISIONS.md` y `../scripts/quality/audit_kb.py`.

---

## Plantilla para nuevas decisiones

```markdown
## DEC-NNN — Título

**Fecha:** YYYY-MM-DD
**Estado:** Activa / Revisada / Revertida
**Área:** [Automatización / Producción / Negocio / Investigación / etc.]

**Problema:** [Qué había que decidir y por qué importaba]

**Alternativas evaluadas:**
[Tabla comparativa mínima con 2 opciones]

**Decisión:** [Qué se decidió]

**Justificación:** [Por qué — en términos de los principios del Canon]

**Criterio de revisión:** [Qué condición activaría re-evaluación]

**Documentos afectados:** [Lista de archivos que reflejan esta decisión]
```

---

## DEC-036 — Los `document_id` se asignan desde un bloque reservado por rama

**Fecha:** 2026-12-24
**Estado:** Activa al integrarse en main
**Área:** Gobernanza documental

**Problema.** El `document_id` se asignaba como «máximo visible + 1», y cada rama ve un máximo distinto. Dos ramas que escriben documentos a la vez eligen el mismo número, y la colisión solo aparece al fusionar, cuando ya hay referencias escritas en el catálogo de Setas OS, en los ADR y en este registro. En diciembre de 2026 pasó dos veces seguidas con los mismos dos documentos: la auditoría de vacíos de parámetros y la propuesta de composición de ingredientes fueron DOC-0171/0172, luego DOC-0175/0176 y acabaron en DOC-0178/0179, con 35 referencias reescritas cada vez. `check_repository.py` detectaba la colisión al fusionar, pero no la evitaba, y cada renumerado incumple §11.2 del estándar de identificadores —un identificador no se modifica después de asignado— y rompe las referencias que ya circularon fuera del repositorio.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| Seguir con «máximo + 1» y renumerar al fusionar | Ningún cambio; numeración densa y sin huecos | Cada colisión cuesta un renumerado con todas sus referencias, e incumple §11.2 cada vez |
| Identificadores no secuenciales (aleatorios o derivados del contenido) | Elimina la colisión por construcción, sin coordinación | Contra §4.2 (secuencial desde `0001`); ilegibles al citarlos de memoria; no ordenan por antigüedad |
| Asignar el número al fusionar, no al escribir | Numeración densa y sin colisión | El documento se escribe sin id, así que no puede citarse ni referenciarse mientras está en la rama, que es justo cuando se revisa |
| Reservar un bloque por rama | La colisión desaparece mientras los bloques sean disjuntos; el documento tiene id desde el primer borrador | Deja huecos donde una rama no agota su bloque; exige un registro versionado y un paso antes de escribir |

**Decisión:** reservar un bloque por rama, con `knowledge_base/00_project/id_blocks.yaml` como registro y `scripts/quality/reserve_id_block.py` como única vía de reserva.

- **Epoch: DOC-0180.** Desde ese número, todo `document_id` debe caer dentro de un bloque reservado. DOC-0179 y anteriores son previos a esta decisión y no se tocan (§11.2).
- **Bloques de 20**, contiguos y disjuntos. Un bloque no se libera ni se reasigna nunca, ni agotado ni con ids sin usar: §11.3 prohíbe reasignar un identificador, y un hueco dentro de un bloque cerrado es un id que nadie usó, no uno disponible.
- **Antes de escribir un documento nuevo**, la rama reserva su bloque y commitea el registro en su primer commit, para que una rama que parta de ahí vea la reserva.
- **`check_repository.py` lo comprueba** en cada corrida de la compuerta: ningún id desde el epoch fuera de un bloque, ningún bloque solapado, ninguno anterior al epoch. Sin esa comprobación la reserva sería una convención que nadie verifica.
- **`--verify`** compara los documentos que la rama añade sobre `origin/main` contra su bloque, de modo que un id mal elegido se vea en la rama y no al fusionar.

**Justificación:** el Canon pide que la evidencia sea trazable, y una referencia es trazable solo si el identificador al que apunta no cambia. El coste de la reserva son huecos en la numeración; el coste de no reservarla es reescribir referencias cada vez que dos ramas coinciden, que es lo que ya pasó dos veces en un mes. Los huecos no contradicen §4.2 en lo que protege —que el número no codifique nada y no se reutilice—, pero sí en «incrementa de uno en uno», así que queda registrado como excepción en §11.8.

**Lo que esta decisión no resuelve:** si dos ramas reservan a la vez partiendo del mismo commit, las dos escriben el mismo bloque en el registro. Eso sí da conflicto de texto al fusionar —el registro es una lista ordenada— y se resuelve moviendo la reserva de la rama que se fusiona después: dos líneas en vez de un renumerado de documentos. `--verify` lo detecta antes. La eliminación total exigiría identificadores no secuenciales, que es la opción descartada arriba.

**Criterio de revisión:** si vuelve a haber una colisión de `document_id` pese a la reserva, o si los huecos superan la mitad del rango asignado, reconsiderar los identificadores no secuenciales.

**Documentos afectados:** `00_project/IDENTIFIER_STANDARD.md` §11.8 y §11.9, `00_project/id_blocks.yaml`, `scripts/quality/reserve_id_block.py`, `scripts/quality/test_reserve_id_block.py`, `scripts/quality/check_repository.py`, `scripts/quality/run.sh`, `09_research/unresolved_questions.md` (F09).

---

*Las decisiones se revisan solo cuando el criterio de revisión se cumple o cuando nueva evidencia Tier 1 contradice la justificación original.*
*El proceso de revisión sigue `SETAS_DE_LA_PENA_CANON.md` §16.*

---

## DEC-037 — Una colisión de `document_id` tiene dueño y procedimiento

**Fecha:** 2026-12-30
**Estado:** Activa al integrarse en main
**Área:** Gobernanza documental

**Problema.** DEC-036 puso los identificadores nuevos en bloques por rama y dio el asunto por cerrado, pero dejó dos cosas sin resolver, y el 2026-12-29 la compuerta falló por las dos a la vez: `DOC-0179` lo declaran dos documentos a la vez en `main` —`09_research/composicion_ingredientes_placeholder_2026-12-22.md` y `09_research/clases_termicas_induccion_shiitake_2026-12-25.md`— y el estándar no decía cuál de los dos es el dueño ni cómo se corrige al otro.

Lo primero es un vacío de §11.7: enuncia que ningún identificador tiene dos dueños, pero cuando los tiene no nombra criterio. Lo que se usó las dos veces anteriores —renumerar el de la rama, no el de `main`— era sensato y quedó escrito solo en una entrada del CHANGELOG, así que cada colisión se resolvió por el criterio de quien leyera la compuerta.

Lo segundo es más serio y es la causa de esta colisión. El epoch `DOC-0180` se escribió como «desde este número la compuerta comprueba el bloque», no como «desde esta fecha un documento nuevo saca su número de un bloque». Un número por debajo del epoch quedó disponible para cualquier documento nuevo. El 2026-12-24 a las 11:11 DEC-036 entró en `main`; el 2026-12-25 a las 19:12 un documento nuevo tomó `DOC-0179` por el método «máximo visible + 1» que DEC-036 ya había sustituido, sobre un número publicado en `main` el día anterior a las 10:13. Ni `validate()` ni `--verify` lo vieron: **las dos funciones saltaban todo número por debajo del epoch** (`if number < registry["epoch"]: continue`). La comprobación pensada para detectarlo en la rama tenía el mismo punto ciego que la de la compuerta, así que el error solo apareció al fusionar, que es justo lo que DEC-036 quería evitar.

Y hay un tercer problema, de redacción: §11.2 prohíbe modificar un identificador asignado «pese a errores de secuencia», sin distinguir el número que a un registro le dieron del número que un registro se escribió. Con esa lectura, corregir una colisión incumple el estándar. Por eso las dos renumeraciones anteriores están registradas como infracciones de §11.2 y por eso nadie escribió un procedimiento: no se escribe el procedimiento de algo que se cree prohibido.

**Decisión:**

- **§11.2 distingue asignación de reclamación.** Protege la asignación que era válida cuando se hizo. Un registro que escribe un identificador que ya tiene dueño no se lo ha asignado: ha hecho una reclamación que el estándar nunca permitió, y quitarla no es modificar un identificador. No es una excepción de §11.8, así que no necesita registrarse como tal.
- **§11.7.1 nombra al dueño: el registro cuya reclamación llegó antes a la rama por defecto**, por fecha de commit en `main`. El resto toma un identificador nuevo de un bloque reservado, con sus referencias vivas actualizadas en el mismo commit. No gana el creado primero, ni el que lleva más tiempo con el número, ni el que tiene menos referencias; un documento renumerado *hacia* un identificador es su dueño si esa renumeración llegó antes.
- **§11.9: el epoch limita qué números puede tomar un documento nuevo, no solo cuáles comprueba la compuerta.** Un documento creado desde el epoch saca su número de su bloque valga lo que valga; por debajo del epoch «libre» significa «que nadie ha publicado todavía», y una rama no ve lo que otra ya publicó ahí.
- **`outside_block()` aplica la regla anterior** y `--verify` la usa: los documentos que la rama añade se contrastan contra su bloque sin consultar el epoch. `validate()` lo sigue consultando a propósito: juzga ids que ya existen, donde los anteriores al epoch son previos a DEC-036 y legítimos.
- **El registro histórico se preserva** (§11.5). La entrada del CHANGELOG del 2026-12-25 que cita `DOC-0179` para el documento de shiitake no se reescribe; la corrección se anota como entrada nueva con los dos números.
- **El documento corregido no lleva `legacy_id`.** `legacy_id` registra un identificador que fue propio (§11.2.1); uno ajeno nunca lo fue, y anotarlo haría que el número volviera a resolver a dos documentos.

**Aplicación a `DOC-0179`:** el dueño es la propuesta de composición de ingredientes, cuya reclamación llegó a `main` el 2026-12-24 a las 10:13 (`9074938`). El documento de clases térmicas, que la tomó el 2026-12-25 a las 19:12 (`5e05b04`, PR #615), pasa a **`DOC-0200`**, con sus tres referencias vivas actualizadas: `INDEX.yaml`, el registro ARK y la verificación de la guía de fructificación.

El renumerado en sí lo aplicó el PR #625 (`cf39360`), en paralelo a esta auditoría y sin coordinarse con ella, y llegó antes a `main`. Llegó a la misma conclusión —el dueño es el documento cuya reclamación se publicó antes—, lo que es evidencia de que el criterio de §11.7.1 ya era el implícito: lo que faltaba no era el criterio sino tenerlo escrito, y que no lo estuviera es justamente lo que permitió que las dos colisiones anteriores se resolvieran en direcciones distintas. Esta decisión no renumera nada, entonces; aporta la regla que dice por qué esa resolución es la correcta y la comprobación que evita la próxima.

Las dos ramas reservaron además el mismo bloque `DOC-0200`–`DOC-0219` el 2026-12-30, que es la colisión de reservas que DEC-036 declaró como límite conocido. Se resolvió como allí se indica: conserva la reserva la rama que se fusionó antes. La rama de esta decisión retira la suya en vez de moverla a otro rango, porque no crea ningún documento y un bloque reservado sin usar es un hueco permanente (§11.3). Un bloque *merged* no se libera nunca; uno que nunca llegó a `main` no se libera porque nunca se reservó.

**Justificación:** DEC-036 redujo la probabilidad de colisión pero dejó sin definir qué hacer cuando ocurre, y una colisión sin dueño designado se resuelve por turnos: los mismos dos documentos se renumeraron dos veces en direcciones distintas. El coste de esta decisión es que un número por debajo del epoch queda inutilizable para siempre aunque nadie lo haya publicado —son huecos, como los que DEC-036 ya aceptó—. El coste de no tomarla es seguir reescribiendo referencias cada vez que alguien elige un número viejo que parecía libre.

**Lo que esta decisión no resuelve:** no recupera las referencias a `DOC-0171`, `DOC-0172`, `DOC-0175`, `DOC-0176` y `DOC-0178` que circularon fuera del repositorio durante las renumeraciones de diciembre; siguen apuntando a otros documentos y no hay forma de corregirlas desde aquí. Tampoco impide que dos ramas reserven el mismo bloque partiendo del mismo commit, que sigue siendo el límite declarado en DEC-036.

**Criterio de revisión:** si vuelve a aparecer una colisión de `document_id` pese a §11.7.1 y §11.9, o si `--verify` deja pasar un caso que la compuerta sí detecta al fusionar, reconsiderar los identificadores no secuenciales que DEC-036 descartó.

---

## DEC-038 — Corrección: la ruta A del Formulador sí aplica la severidad

**Fecha:** 2026-12-30
**Estado:** Activa
**Área:** Investigación / Gobernanza de hallazgos

**Problema.** El 2026-12-30 publiqué dos comentarios en el PR #622 afirmando que las dos rutas que producen Escenarios en Setas OS puntúan distinto: que el puente del Perito (`perito-scenarios-bridge.js`) pasa la severidad a `scoreRecipe` y que `simulador-app.jsx` no. Sobre esa base describí una inconsistencia entre paneles, cifré una diferencia de 93 `excellent` contra 88 `good`, y presenté como caso titular que una receta con dos fallas críticas recibía 54 `needs_work` por la ruta A donde el puente daba 25 `critical`.

**Las dos afirmaciones son falsas.** `simulador-app.jsx:304` define `scoreAn`, documentado en su propio comentario como «puente hacia scoring.js (SetasScoring), fuente única del score», y calcula `assessSeverity(an)` inyectando `criticals`, `warnings` y `severity` en **toda** llamada. El `scoreAdapter` de `runHybridRecipeSearch` llama a `scoreAn`, no a `scoreRecipe`. Medido sobre la receta recomendada de Orellana gris: la ruta A tal como la ejecuta producción da **88 `good`**, idéntico al puente; los 93 `excellent` salían de llamar a `scoreRecipe` directamente, que es lo que hacía mi script y no lo que hace la aplicación. En el caso titular, la ruta A da **25 `critical`**, no 54.

**Causa del error.** Leí la lista literal de argumentos de `scoreAdapter`, vi que no nombraba la severidad y concluí que faltaba, sin comprobar qué hace la función intermedia que sí la llama. Todo lo demás —la inconsistencia entre paneles, la diferencia de etiquetas, la recomendación de cambiar el contexto de puntuación— se construyó encima de esa lectura.

Un segundo error de la misma familia, también publicado: afirmé que las dos rutas recomiendan recetas distintas para la misma entrada. La medición venía de `flow-parity-report.js`, cuyo `loadFlowA` **inyecta** la receta del caso en `runHybridRecipeSearch`. En producción esa función se llama en tres sitios (`optimalAn`, `formularConStockBodega`, `loadOptimal`) y **los tres pasan `recipe:[]`**. El informe no afirma que la forma de la llamada coincida con producción; la sobreinterpreté.

**Decisión:**

- **Un hallazgo sobre el comportamiento de producción no se reporta hasta haberlo trazado por la ruta de llamada real**, no por la lista de argumentos del sitio donde aparece. Si entre el llamador y la función que decide hay un puente, adaptador o envoltorio, se lee lo que ese intermediario añade antes de afirmar qué contexto recibe la función.
- **Una medición hecha con un arnés no se presenta como comportamiento de producción hasta verificar que el arnés llama al código como lo llama la aplicación.** `flow-parity-report.js` es fiel a su propósito —comparar revisiones entre sí— y no pretende reproducir la forma de llamada de producción.
- **El registro de esta corrección vive aquí.** Los dos comentarios del PR #622 quedan sin editar por decisión de Sebastián, así que no son el registro de lo que resultó cierto. Quien los lea debe llegar a esta entrada.

**Lo que sí quedó establecido y se sostiene:**

| Hallazgo | Estado |
|---|---|
| Cadena de carga del puente: `firebase/auth-gate.js:237` → `firebase/error-monitor.js:16` → `perito-scoring-hook.js` → `perito-scenarios-bridge.js` | verificado |
| El hook envuelve `scoreRecipe` sin alterarlo: llama al original, devuelve el resultado intacto y solo emite `setas-perito-model` | verificado |
| El puente corre una búsqueda completa por ráfaga (~805 ms en gris) y la pinta en `#perito-scenarios-v1`, dentro del `#bl-perito` de `views/perito-panel.jsx:27`; su resultado no alimenta a la otra ruta | verificado |
| Las dos rutas responden preguntas distintas: generar desde cero para una especie frente a variar la receta que el usuario edita | verificado |
| `perito-workbench-worker.js` no se instancia nunca: no hay un solo `new Worker` en el repositorio | verificado |
| Única diferencia real que queda en el contexto de puntuación: el puente añade `historyCalibration` y la ruta A no | verificado, sin resolver |

**Justificación:** el Canon exige no inventar estado del producto y etiquetar lo que es estimación. Un hallazgo mal trazado y publicado con cifras tiene más autoridad aparente que una duda bien planteada, y en este caso llevó a decidir dos cambios de código —que el puente dejara de buscar, y después que la ruta A pasara la severidad— de los cuales el primero habría borrado los Escenarios de la receta viva y el segundo ya estaba implementado. El coste de esta entrada es admitir el error en el registro canónico; el de no escribirla es que los dos comentarios del PR queden como la única versión.

**Criterio de revisión:** si se decide que `historyCalibration` deba influir también en lo que se genera desde cero, esa es una decisión sobre ADR-0004 y ADR-0007 que necesita corpus (`ground-truth-fixtures.json`, hoy ausente) y entra por su propia entrada, no como corrección de esta.

**Documentos afectados:** ninguno. Esta entrada no cambia código ni parámetros; corrige el registro de un hallazgo.

---

## DEC-039 — Enmienda a DEC-002: el SHT3x no es referencia primaria de HR en fructificación; ese papel pasa al SHT45

**Fecha:** 2027-01-01
**Estado:** Activa — **aprobada por el propietario el 2027-01-01**. La aprobación fija la asignación de papeles y el plan de medición; **no autoriza energizar, cablear ni instalar ningún sensor**, y no cualifica hardware: los dos SHT45 breakout siguen sin prueba eléctrica y la identidad de las dos sondas Klanata sigue sin confirmar. Hasta que los SHT45 pasen banco, fructificación sigue midiendo con el SHT3x y ese dato se rotula como tomado fuera del rango recomendado del sensor.
**Área:** Sensores / Automatización
**Enmienda:** DEC-002 (SHT3x primario). No la reemplaza: acota su alcance a las zonas por debajo de 80 % HR y reasigna el papel primario en fructificación.

**Problema:** DEC-002 eligió el SHT3x como sensor primario de T/HR para los módulos de producción, justificado por una exactitud de ±2 % HR y por «protección IP adecuada para ambiente húmedo». Las cámaras de fructificación de Setas de la Peña operan entre 85 y 95 % HR de forma sostenida (`05_equipment/environmental_control.md`, y la misma cifra en DEC-025). La pregunta es si la exactitud que justificó la elección es válida en el aire donde el sensor tiene que medir.

**Evidencia (Tier 1 — hojas de datos y notas de aplicación del fabricante, leídas el 2027-01-01):**

| Hallazgo | Fuente | Confianza |
|---|---|---|
| «The sensor shows best performance when operated within recommended normal temperature and humidity range of 5 °C – 60 °C and **20 %RH – 80 %RH**. Long-term exposure to conditions outside normal range, especially at high humidity, **may temporarily offset the RH signal (e.g. +3%RH after 60h kept at >80%RH)**. After returning into the normal temperature and humidity range the sensor will slowly come back to calibration state by itself.» | Datasheet SHT3x-DIS §1.1, v7.1, diciembre 2025 | Alta |
| «The SHT3x is equipped with an internal heater, which is **meant for plausibility checking only**. The temperature increase achieved by the heater depends on various parameters and lies in the range of **a few degrees centigrade**.» Potencia del calentador: 3,6–33 mW (Tabla 3) | Datasheet SHT3x-DIS §4.10 y Tabla 3 | Alta |
| El SHT4x declara **el mismo rango recomendado (20–80 % HR) y la misma cifra de creep (+3 %RH tras 60 h a >80 %RH)** | Datasheet SHT4x §2.3, v7.3, junio 2026 | Alta |
| Usos del calentador del SHT4x: retirar agua condensada y «**Creep-free operation in high humid environments. Periodic heating pulses allow for creep-free high-humidity measurements for extended times.**» Potencias 20/110/200 mW, duración 0,1 o 1 s, ciclo de trabajo máximo 10 % | Datasheet SHT4x §4.9 y Tabla 9 | Alta |
| Receta medida de mitigación continua: **pulso de 200 mW durante 1 s cada minuto, más 1 min de equilibración**, «the creep offset can be almost completely compensated for», evaluado a 90 % HR | Application Note Creep Mitigation SHT4x §3, v1, abril 2022 | Alta |
| Tabla de comparación del fabricante: SHT3x «Heater for plausibility checks only» frente a SHT4x «Powerful heater with ΔT60°C, Full condensation robustness» | HT Transition Guide SHT3x → SHT4x, «Important changes» | Alta |

**Lo que la evidencia NO dice, y no debe inferirse:**

- **El SHT3x no es menos exacto de base.** Su exactitud típica (±2,0 – ±1,5 % HR) es comparable a la del SHT45, y ambos sensores sufren el mismo creep con la misma cifra declarada: es física del polímero capacitivo, no un defecto de una familia. La diferencia es que **el SHT4x tiene una vía de mitigación documentada y el SHT3x no**.
- **El creep es reversible, no una avería.** Ambas hojas de datos dicen que el sensor vuelve a especificación por sí solo al regresar al rango recomendado.
- **La equilibración de 1 min no es transferible a nuestra cámara.** La nota de creep se midió a 25 °C de temperatura ambiente y advierte que «the equilibration time would probably increase at temperatures below 25 °C because of the slower diffusion process of water molecules into the sensing polymer». Fructificación opera a 16–17 °C: el período de muestreo efectivo hay que medirlo, no copiarlo.
- **No hay dato de terceros.** Toda la evidencia es del fabricante. No se localizó ningún estudio independiente que mida creep del SHT3x frente al SHT45 en una cámara de hongos.
- **Nada aquí cualifica el hardware que hay en Tenjo.** Los dos SHT45 breakout están fotografiados y sin prueba eléctrica; la identidad de las dos sondas Klanata (modelo SHT45 por verificar) sigue sin confirmar (`CURRENT_OPERATIONS.md`, reconciliación del 2026-11-11). Esta entrada asigna papeles, no declara sensores operativos.

**Consecuencia sobre el criterio de revisión de DEC-002.** DEC-002 fija como criterio «si se mide deriva superior al ±3 % respecto al valor de referencia en campo, evaluar recalibración o sustitución». La hoja de datos predice **exactamente +3 % HR en 60 horas por la condición de operación misma**. El criterio se dispararía por creep esperado y reversible, no por un fallo del sensor, y llevaría a recalibrar o sustituir un sensor sano. Es un defecto del criterio, no del hardware.

**Restricciones:** no comprar nada (los SHT45 ya están en inventario); no abrir la cámara más de lo necesario; cuidador no técnico en sitio; el lote 1 todavía no está inoculado, así que el cambio de papeles puede hacerse antes de que existan datos que reinterpretar.

**Alternativas evaluadas:**

| Opción | Ventajas | Desventajas |
|---|---|---|
| A. Conservar DEC-002 sin cambios | Cero trabajo; el SHT3x ya está instalado en sonda AC Infinity | La referencia primaria de HR opera permanentemente fuera de su rango recomendado, sin vía de mitigación, y el criterio de revisión se dispara por creep esperado |
| B. Corregir por software el offset de creep | No toca hardware | Requiere conocer la historia de humedad del sensor y un modelo de creep que Sensirion no publica; convertiría una medición en una estimación, contra CANON |
| **C. SHT45 como referencia primaria de HR en fructificación, con calentador; SHT3x como testigo sin calentar** | Usa inventario existente; la mitigación está documentada y medida por el fabricante; la divergencia entre el calefaccionado y el no calefaccionado **mide el creep acumulado** y sirve de indicador de salud | Exige comisionar los SHT45 (sin prueba eléctrica hoy); baja el período de muestreo de HR a minutos; el pulso invalida el canal de T del mismo chip |
| D. Sensor industrial calefaccionado de terceros | Pensado para el caso | Compra no presupuestada; no hay dato independiente que lo justifique sobre la opción C |

**Decisión:** Opción C, con estos límites:

- **Fructificación (85–95 % HR):** la referencia primaria de HR pasa al **SHT45**, operado con mitigación continua de creep. Punto de partida para el banco, no setpoint aprobado: pulso de 200 mW / 1 s cada minuto más equilibración, con el período de equilibración **medido a la temperatura real de la cámara** (16–17 °C), no heredado de los 25 °C de la nota. Ciclo de trabajo resultante con 1 s cada 60 s = 1,67 %, dentro del máximo de 10 % que fija la hoja de datos.
- **El SHT3x no se retira:** queda como **testigo de creep sin calentar** en la misma cámara y como primario en incubación, pasillo y cualquier zona por debajo de 80 % HR, donde su exactitud sí está especificada. DEC-002 sigue vigente con ese alcance.
- **El lazo de calor no usa el canal de temperatura del SHT45 calefaccionado.** La hoja de datos advierte que durante el calentamiento «sensor specifications are not valid» y que el canal de T queda desplazado por estrés mecánico térmico. El termostato toma su temperatura de otro sensor, o descarta las muestras de pulso y equilibración.
- **Alimentación:** el calentador toma hasta ~75 mA en su ajuste más alto y la hoja de datos advierte que una fuente débil puede provocar un reset del sensor. Comisionar con la mitigación del brownout ya documentada para estos nodos antes de habilitar el calentador.
- **Setas OS:** mientras los SHT45 no estén cualificados, la HR de fructificación se muestra con su procedencia y sin promediar las dos familias de sensores en un solo número.

**Plan de medición:** comparar SHT45 calefaccionado, SHT3x sin calentar e Inkbird en el mismo aire durante un mínimo de 72 h a HR de fructificación, registrando el período de equilibración observado. Criterio de aceptación del sesgo: el de DEC-003 (menor que ±5 %). La divergencia creciente entre el calefaccionado y el no calefaccionado es la medida del creep y se registra como tal, no como avería del SHT3x.

**Criterio de revisión:** si la comparación muestra que el SHT3x sin calentar se mantiene dentro de ±3 % frente al calefaccionado a lo largo de una oleada completa, el creep no es operativamente relevante a nuestra HR y temperatura, y esta enmienda se revierte documentadamente. Si los SHT45 no superan la prueba eléctrica, la fructificación sigue con SHT3x **y el dato se rotula como fuera de rango recomendado**, que es lo que hoy no se declara.

**Documentos afectados:** `DECISIONS.md` (DEC-002), `05_equipment/environmental_control.md`, `CURRENT_OPERATIONS.md`, `metadata/equipment.yaml`.
