---
title: "Auditoría de DEC-025 — Controller 69 Pro para H4 y T7"
document_id: DOC-0156
category: research
load_priority: on_request
last_reviewed: 2026-12-01
status: draft
authority: advisory_research
confidence: medium
related_documents:
  - ../DECISIONS.md
  - clima_iluminacion_cloudlab_844_2026-11-26.md
  - ../05_equipment/environmental_control.md
  - ../SETAS_DE_LA_PENA_CANON.md
  - unresolved_questions.md
  - preparacion_revision_canon_2026-12-29.md
---

> Auditoría consultiva pedida por el propietario el 2026-12-01. No cambia el estado de DEC-025 («Propuesta — pendiente de aprobación del propietario»), no aprueba compras, consignas ni niveles. Las mejoras propuestas se aplican solo si el propietario las aprueba.

# Auditoría de DEC-025 — Controller 69 Pro para H4 y T7

> **Aplicado el 2026-12-01:** por pedido del propietario, las mejoras M1–M8 se incorporaron al texto de DEC-025. La nota de M5 se añadió a DEC-006 y la de M6 a I10. El propietario aprobó DEC-025 el mismo día; el respaldo manual (M2) quedó como borrador en `05_equipment/environmental_control.md`, pendiente de prueba en banco.

## 1. Veredicto

La elección técnica (opción C, Controller 69 Pro, CO₂ medido por el ESP32 y ventilación decidida por el operario) es coherente con las fuentes citadas y con DEC-001, DEC-003 y DEC-006. La decisión **no está lista para aprobarse tal como está redactada**, por tres motivos:

- Choca con dos reglas del CANON que no admiten desviación por §16.1: registro de toda acción automatizada (§7) y recuperación manual documentada (§17).
- Su premisa quedó desactualizada: decía «el propietario va a comprar», y DOC-0150 registra dos unidades ya reportadas.
- No define dónde se instala la segunda unidad, lo que puede crear un punto único de falla entre las dos cámaras.

Con las mejoras M1–M7 de la §3 queda en condiciones de aprobarse.

## 2. Hallazgos

| # | Hallazgo | Evidencia | Impacto |
|---|---|---|---|
| H1 | **Registro de actuaciones (CANON §7).** §7 exige que toda acción automatizada deje un registro accesible al operario y declara: «Automation that cannot be monitored is not implemented». DEC-025 acepta como riesgo que la actuación del H4 y del T7 quede en un sistema cerrado que Setas OS no registra. §7 no figura entre las reglas por defecto de §16.1, así que no se puede dejar de lado con una desviación. | CANON §7 y §16.1; DEC-025, «Riesgo aceptado» | Aprobada así, DEC-025 contradice el CANON. La app de AC Infinity declara exportación CSV de datos climáticos y un historial de disparadores ([guía de la app](https://www.acinfinity.com/pages/technical-guides/how-to-use-the-ac-infinity-app.html), [ficha del 69 Pro](https://acinfinity.com/hydroponics-growers/controllers/smart-uis-controllers/controller-69-pro/)); no está verificado que el CSV incluya el nivel de cada puerto. |
| H2 | **Recuperación manual (CANON §17).** §17 exige un procedimiento manual de respaldo para cada actuador crítico (humidificador, extractor). DEC-025 no lo define: qué hace el operario si falla el controlador, la app o el WiFi. | CANON §17; DEC-025 | Falta un requisito del CANON. El manual del T7 dice que con un 69 Pro conectado se anulan sus ajustes de a bordo; no se sabe qué pasa al desconectarlo. |
| H3 | **Premisa desactualizada.** DEC-025 dice que el propietario «va a comprar» un controlador y lista como no verificado si el 69 Pro conserva la programación. DOC-0150 (2026-11-26) registra **dos** Controller 69 Pro reportados y cita el FAQ del fabricante: el CTR69P conserva sus ajustes tras un corte de energía. | DOC-0150, «Inventario» y nota del FAQ (manual CLOUDWAY, p. 70) | El texto se queda corto y no gobierna la segunda unidad. |
| H4 | **Segunda unidad y aislamiento entre módulos.** DOC-0150 asigna una unidad a CLOUDLAB 844 y deja la otra en reserva; DEC-025 no lo dice. Si un solo controlador gobernara extractores de las dos carpas, su falla detendría la ventilación de ambas. | CANON §7 («No single control point governs all production modules») y §17 (punto único de falla) | Hay que fijar «un controlador por cámara». |
| H5 | **DEC-006 sin nota recíproca.** DEC-025 se presenta como «modificación provisional de DEC-006», pero DEC-006 sigue «Activa» con relé por ESP32 y sin referencia a DEC-025. | `DECISIONS.md`, DEC-006 | Un lector de DEC-006 no ve la enmienda. |
| H6 | **Revisión a 60 días sin fecha de inicio.** El criterio dice «revisión a los 60 días de comisionar», pero no hay registro de la fecha de comisionamiento. | DEC-025 | La revisión puede no ocurrir nunca. |
| H7 | **Cuenta y nube.** La única vía remota es la nube de AC Infinity. DEC-025 no dice a nombre de quién va la cuenta, quién tiene acceso ni qué pasa si el cuidador cambia los programas desde la app. | DEC-025, «No verificado» | Riesgo de cambios no documentados (CANON P-04). |
| H8 | **Pruebas de banco sin criterio de aceptación** en las pruebas 1 y 3 («estado tras corte», «alcance del WiFi»). | DEC-025, «Pruebas de banco previas» | Una prueba sin criterio no aprueba ni rechaza. |

## 3. Mejoras propuestas

| # | Cambio a DEC-025 | Resuelve |
|---|---|---|
| M1 | **Registro.** Antes de que el controlador gobierne un equipo con bloques dentro, una de dos: (a) exportar del 69 Pro el CSV y el historial al menos semanalmente y anexarlo al registro del lote, tras verificar en banco que contiene el nivel o estado de cada puerto; o (b) que el ESP32 registre una señal independiente de la actuación (consumo eléctrico del H4/T7, o caudal/HR de salida), con fecha y hora. Si ninguna es posible, el H4 y el T7 siguen en manual. | H1 |
| M2 | **Respaldo manual por equipo**, escrito para el cuidador: desconectar el cable UIS, comprobar el modo propio del H4 (conserva el último nivel según su manual) y del T7 (verificar en banco si vuelve a sus ajustes de a bordo), nivel o ajuste manual de referencia, y a quién avisar. Se prueba en banco con la sala vacía. | H2 |
| M3 | Actualizar «Problema» y «No verificado»: dos unidades reportadas, pendientes de identificación física (modelo y número de serie); la conservación de ajustes tras un corte está documentada por el fabricante (DOC-0150) y se confirma en banco. | H3 |
| M4 | **Un controlador por cámara.** El 69 Pro de CLOUDLAB 844 gobierna solo equipos de esa carpa; el segundo queda en reserva o se asigna a Martha en una decisión aparte. Ningún controlador mezcla equipos de dos cámaras. | H4 |
| M5 | Añadir a DEC-006 una línea: «Enmienda provisional por DEC-025 al aprobarse: ventilación del H4 por 69 Pro con decisión del operario según el CO₂ del ESP32». | H5 |
| M6 | Criterio de revisión con fecha: la fecha de comisionamiento se registra en `CURRENT_OPERATIONS.md` y `metadata/equipment.yaml`; la revisión vence 60 días después y se anota en `unresolved_questions.md` (I10). | H6 |
| M7 | Cuenta a nombre del propietario; el cuidador accede como usuario invitado si la app lo permite; todo cambio de programa se anota en el registro del lote con fecha, puerto y valor anterior y nuevo. | H7 |
| M8 | Criterios de aceptación de las pruebas: (1) tras cortar y devolver la energía, el H4 vuelve a su nivel programado y el T7 a su estado programado o a apagado, nunca a máximo sin consigna, en tres repeticiones; (3) el controlador conserva y ejecuta su programa con el WiFi desconectado durante 24 h. | H8 |

## 4. Qué decidir

- **Aprobar DEC-025 con M1–M8:** pasa a «Activa» con la redacción enmendada; el controlador no gobierna equipos con bloques dentro hasta cumplir M1, M2 y las pruebas de banco.
- **Dejarla en propuesta** hasta tener las pruebas de banco: los equipos siguen en manual (opción A).
- Este punto puede tratarse en la sesión del 2026-12-29 (DOC-0155 §4).
