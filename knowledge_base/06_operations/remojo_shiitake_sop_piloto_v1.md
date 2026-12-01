---
title: "SOP piloto — higiene del remojo de bloques de shiitake v1"
document_id: DOC-0160
category: operations
load_priority: selective
status: active
last_reviewed: 2026-12-01
confidence: experimental
primary_sources:
  - ../09_research/investigacion_vacios_plagas_sustrato_agua_regulacion_2026-12-01.md
  - "USDA AMS / American Mushroom Institute, Fresh Mushroom Food Safety Standards (MGAP), 2010"
  - "Resolución 2115 de 2007 (agua para consumo humano)"
  - "Mississippi State University Extension, M2492 (2025)"
related_documents:
  - ../01_species/lentinula_edodes.md
  - ../04_facility/fruiting.md
  - cleaning.md
  - batch_tracking.md
  - quality_control.md
  - ../07_business/regulatory_framework.md
  - ../09_research/investigacion_vacios_plagas_sustrato_agua_regulacion_2026-12-01.md
  - ../09_research/unresolved_questions.md
---

# Alcance / autoridad

> **Convertido en SOP piloto por instrucción del propietario el 2026-12-01.** Todos los valores de este documento son **provisionales — piloto** (sección «Piloto en Tenjo»). Ninguno es parámetro canónico ni entra en `KB_SPP`.

Este SOP gobierna la **higiene** de toda inmersión de bloques de *Lentinula edodes* en agua, sea para inducir la fructificación o para rehidratar entre cosechas: calidad del agua, preparación del tanque, segregación de bloques, registro y destino del agua usada.

**No fija** si se remoja, cuánto tiempo, a qué temperatura ni en qué momento. Eso depende de la cepa y de la madurez del bloque (SH02, SH04, SH07) y lo gobiernan `../04_facility/fruiting.md` (§ Inducción de shiitake) y `../01_species/lentinula_edodes.md` (§ Inducción y fructificación).

**No autoriza** ningún vertimiento. El destino del agua usada queda pendiente de la respuesta escrita de la CAR (W04, R02).

**Por qué existe:** el remojo después de la primera cosecha reúne tres riesgos. Es el momento con más brotes de *Trichoderma* documentados en shiitake en bolsa (Wang et al. 2016). El agua toca el hongo, y las guías MGAP piden que esa agua tenga calidad microbiológica de agua potable. Y es la principal fuente de agua residual no doméstica del predio. Fuentes y límites: DOC-0159.

# R0 — Compuertas antes del primer remojo

| Requisito | Evidencia | Si no cumple |
|---|---|---|
| Agua analizada | Resultado de laboratorio autorizado (Res. 1764/2026) de la fuente y del punto de uso, con E. coli y coliformes totales (P1, P2) | **No remojar**; registrar y decidir con el propietario |
| Tanque dedicado | Recipiente usado solo para remojo, sin residuos de químicos, con tapa; volumen útil anotado | No remojar en recipientes de otro uso |
| Bloques aprobados | Madurez aprobada según `../04_facility/fruiting.md` y registro del bloque en `batch_tracking.md` | No remojar |
| Destino del agua definido | Punto de descarga elegido por el propietario y anotado; nunca a cauce ni al sistema séptico doméstico (separación exigida por la Res. 699/2021) | No remojar hasta definirlo |
| Insumos de limpieza | Detergente, hipoclorito con la concentración de `cleaning.md`, agua potable para enjuague | No remojar |

# R1 — Procedimiento por tanda

1. **Inspeccionar cada bloque antes del agua.** Fotografiar. Separar todo bloque con signos compatibles con *Trichoderma* u otro competidor: ablandamiento de la bolsa o del bloque sin causa clara, manchas, color verde, olor a moho en lugar de olor a hongo, viscosidad. Un bloque sospechoso **no entra al tanque**; se retira del área de cultivo y se registra (`quality_control.md`).
2. **Pesar** cada bloque y anotar el peso inicial.
3. **Llenar el tanque con agua nueva** de la fuente analizada. Si es agua clorada de acueducto, dejarla reposar en el tanque tapado el tiempo P4 antes de usarla.
4. **Registrar** temperatura del agua, hora de inicio y número de bloques.
5. **Sumergir** solo los bloques aprobados de la misma tanda. No mezclar en el tanque bloques de lotes o fases distintas.
6. **Retirar a la hora definida por el protocolo de inducción** vigente para la cepa (no por este SOP), escurrir y pesar de nuevo. Anotar ganancia de masa.
7. **Medir el volumen de agua usada** y descargarla en el punto definido en R0. Anotar volumen, fecha y punto.
8. **No reutilizar el agua** en otra tanda (P3).
9. **Limpiar el tanque:** lavar con detergente, desinfectar con hipoclorito a la concentración y el tiempo de contacto de `cleaning.md`, enjuagar con agua potable y dejar secar boca abajo antes de la siguiente tanda (P5).
10. **Vigilar los bloques remojados** en las dos semanas siguientes y registrar cualquier contaminación con la fecha del remojo, para relacionarla con la tanda.

# R2 — Hoja mínima por tanda

| Campo | Ejemplo de registro |
|---|---|
| `soak_id` | REM-AAAAMMDD-n |
| Lote y bloques | IDs de `batch_tracking.md` |
| Bloques excluidos | ID, foto y motivo |
| Fuente de agua y análisis vigente | Fuente; fecha y número del informe de laboratorio |
| Reposo de agua clorada | Sí/No; horas |
| Temperatura del agua | °C al inicio y al final |
| Inicio y fin | Hora |
| Masa por bloque | g antes y después |
| Volumen descargado y punto | L; punto |
| Limpieza del tanque | Producto, concentración, tiempo, responsable |
| Contaminación en 14 días | ID de bloque y fecha de detección |

# Piloto en Tenjo

Parámetros **provisionales — piloto**. Revisión obligatoria el **2027-03-01**; sin revisión registrada en esa fecha quedan inactivos.

| ID | Valor provisional | Fuente o razonamiento | Tier | Inicio | Criterio para promover o retirar |
|---|---|---|---|---|---|
| P1 | Agua de remojo con E. coli y coliformes totales no detectables en 100 mL | Res. 2115/2007; MGAP aplica el estándar microbiológico de agua potable al agua que toca el hongo | Norma colombiana + Tier 2 | 2026-12-01 | Promover si los análisis del punto de uso del piloto cumplen y se adopta en `quality_control.md`; revisar si el laboratorio o la CAR indican otro criterio |
| P2 | Analizar la fuente al menos cada 6 meses y el punto de uso antes del primer remojo | MGAP (USDA/AMI, 2010) | Tier 2 | 2026-12-01 | Ajustar la frecuencia según los dos primeros resultados y los cambios de fuente |
| P3 | Agua nueva en cada tanda; nunca reutilizar | Inferencia: sin fuente sobre transmisión de *Trichoderma* por el agua de remojo; `lentinula_edodes.md` ya pide renovar el agua | Tier 3 | 2026-12-01 | Retirar solo con evidencia de que la reutilización no aumenta la contaminación |
| P4 | Reposo del agua clorada de acueducto, tanque tapado, una noche (≈12 h) antes de remojar | MSU Extension M2492 (2025) | Tier 2 | 2026-12-01 | Revisar si se mide cloro residual y se define un umbral; el efecto del cloro sobre el micelio no está cuantificado |
| P5 | Lavado, desinfección con hipoclorito según `cleaning.md` y secado del tanque entre tandas | Práctica de higiene de equipos; `cleaning.md` | Tier 3 | 2026-12-01 | Promover si la contaminación tras remojo es baja en tres ciclos; reforzar si no |

# Fuera de alcance y preguntas abiertas

- **Inducción** (duración, temperatura, choque frío): SH07, `../04_facility/fruiting.md`.
- **Vertimiento**: no se halló exención de permiso para descargar al suelo agua residual no doméstica de un cultivo pequeño (Decreto 50/2018). Consulta escrita a la CAR Sabana Centro pendiente (W04, R02).
- **Efecto del cloro** del agua sobre el micelio y los primordios: sin fuente.
- **Humidificadores y nebulizadores**: misma exigencia de agua (MGAP), pero su limpieza no está en este SOP.
