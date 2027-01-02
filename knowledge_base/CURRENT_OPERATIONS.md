---
title: Estado Operacional Actual — Setas de la Peña
document_id: DOC-0051
category: meta
load_priority: always
last_updated: 2027-01-02
last_reviewed: 2027-01-02
status: active
---

# CURRENT_OPERATIONS

Estado operacional granular. Actualizar en cada visita al cultivo o cada vez que cambie un parámetro activo. Este archivo complementa `FARM_BRAIN.md` (visión estratégica) con datos tácticos de campo.

**Responsable de actualización:** Sebastián (remoto) o cuidador in situ.
**Frecuencia mínima:** Cada 48 horas durante producción activa.

---

## FASE ACTUAL

**El propietario confirmó el 2026-12-23 que no hay lotes todavía y que va a arrancar el primero.**

**¿Se puede inocular el lote 1?** La última evidencia registrada mantiene el piloto de shiitake en preproducción, pendiente de liberación. DEC-033 aprobó el plan de 30 bloques de 2,0 kg. La autorización para inocular depende del cierre documentado de G1–G4 y de la revisión del responsable. [Ficha del lote 1](06_operations/ficha_piloto_shiitake_30_bolsas_v1.md) · [Matriz de comisionamiento](06_operations/operational_commissioning.md).

**¿Qué respalda ese estado?** El 1 de diciembre de 2026 el propietario confirmó cero lotes activos, sin recepción de spawn de shiitake ni inoculación. Ese día declaró completo el comisionamiento del All American 1941X. Los registros que respaldan las compuertas siguen pendientes de incorporación. La presencia, masa y condición del spawn de otras especies requieren confirmación en Tenjo.

**¿Qué falta para inocular?** El inventario único de materiales, instrumentos y compuertas pendientes está en [Arranque del lote 1](06_operations/arranque_lote1_checklist.md) (DOC-0175). Faltantes principales al 2026-12-23, según los registros de este repositorio: el spawn (sin recibir), ~19,7 kg de pellets, la cal hidratada de la receta (Bodega registra cal viva, que es otro compuesto) y los instrumentos de pesaje, pH y temperatura de producto, que no figuran en el inventario de equipos.

**¿Qué cambiaría la decisión?** Vincular las evidencias existentes de G1–G4 a la matriz, registrar la recepción y trazabilidad del spawn y presentar los resultados al responsable para que registre su decisión. DEC-019 admite «cepa no identificada» en el lote 1 y exige proveedor, lote, fecha de elaboración, fecha y condición de recepción, y almacenamiento. Si el responsable libera el lote, registrar la inoculación efectiva en Setas OS cuando ocurra. [Control de calidad](06_operations/quality_control.md) · [Seguimiento de lotes](06_operations/batch_tracking.md).

---


### Reconciliación de sensores — 2026-11-11

El propietario presentó fotografías y declaró **dos sondas metálicas Klanata (modelo SHT45 por verificar), dos SCD30 (cantidad comunicada; la foto del empaque por sí sola no identifica ambas unidades), un MH-Z19C (etiqueta visible) y dos SHT45 breakout (fotografiados)**. La declaración actualiza el conteo reportado; no constituye prueba de calibración, pinout, funcionalidad ni instalación. La exclusión histórica `EXC-SCD30-AMAZON-001` corresponde a un pedido anterior no entregado y no debe utilizarse para descartar automáticamente las dos unidades ahora declaradas. Ver [plan de asignación a tres módulos](05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md).

CLOUDLAB 844 es la carpa y CloudForge T7 el humidificador; Martha Tent es la segunda carpa. **DEC-002** (SHT3x primario de T/HR) fue **enmendada el 2027-01-01 por DEC-039, aprobada por el propietario**; Klanata sigue como referencia candidata. Según DEC-039: la referencia de HR en fructificación pasa al SHT45 y el SHT3x queda como testigo de creep sin calentar, porque la hoja de datos del SHT3x especifica su exactitud dentro de 20–80 % HR y la cámara opera a 85–95 %. **El cambio no está ejecutado:** los SHT45 no tienen prueba eléctrica, así que hoy fructificación se sigue midiendo con el SHT3x y ese dato se rotula como tomado fuera de su rango recomendado. DEC-002 sigue vigente por debajo de 80 % HR. El SHT45 breakout es sensor de aire de la incubadora. No se han energizado ni comisionado nuevos sensores mediante esta actualización.

## HARDWARE — ESTADO HOY (Inventario Físico en Tenjo)

| Ítem | Cantidad | Estado | Ubicación / Rol |
|---|:---:|---|---|
| AC Infinity CLOUDLAB 844 (4×4×6.7 ft) | 1 | Operacional | Tenjo — Carpa principal de fructificación Fase 1 |
| Martha Tent Terra Fungus 63" | 1 | Operacional | Tenjo — Carpa de I+D / prototipado y cuarentena; kit listado con LED blanca 6500 K y temporizador (lámpara instalada/intensidad por verificar) |
| AC Infinity CloudForge T7 (15 L) | 1 | Operacional | Tenjo — Humidificador principal CLOUDLAB 844 |
| VIVOSUN AeroStream H05 (5 L) | 1 | Operacional (manual) | Tenjo — Humidificador auxiliar Martha Tent (sensor HR descartado) |
| AC Infinity Cloudline H4 4" (IP65) | 2 | Operacionales | Tenjo — Extracción y FAE principal |
| Klanata SHT45 (sonda metálica; identidad exacta por verificar) | 2 reportadas | Sin prueba eléctrica | Reserva provisional: una por cada carpa, como referencia secundaria; asignación pendiente de validación |
| Sensirion SHT3x (sondas AC Infinity) | 2 | Operacionales | Tenjo — **DEC-039 (aprobada 2027-01-01)** reasigna el papel primario de HR en fructificación al SHT45 y deja el SHT3x como testigo de creep sin calentar y primario por debajo de 80 % HR. Sin ejecutar mientras los SHT45 no pasen banco: hoy sigue midiendo fructificación, con el dato rotulado como fuera de su rango recomendado (20–80 % HR frente a 85–95 % de la cámara) |
| Sensirion SHT45 Breakouts | 2 confirmados en fotos | No conectados / sin prueba | Incubadora: 1 para aire; 1 reserva de banco |
| EC Buying MH-Z19C (NDIR CO₂) | 1 | Disponible | Tenjo — Sensor CO₂ con ABC=OFF (`automatic_baseline_calibration: false`). Factor 1,369 para 2.600 m: **aproximación declarada, no verificada para esta unidad** (el manual de Winsen no lo documenta); publicar serie cruda y corregida por separado |
| Sensirion SCD30 (NDIR CO₂) | 2 reportados | Identidad y funcionamiento pendientes de confirmar | Reserva provisional: CLOUDLAB 844 y Martha, uno por carpa, sin control automático aprobado. Compensa altitud en el propio sensor (`altitude_compensation: 2600m`): **no lleva el multiplicador del MH-Z19C**. Con ASC desactivado y sin FRC, su deriva especificada de ±50 ppm no está vigente (ALT09) |
| Inkbird IBS-TH2 Plus | 2 | Operacionales | Tenjo — Termohigrómetros Bluetooth para verificación cruzada |
| ESP32-WROOM-32 ACEIRMC | 3 | Operacionales | Tenjo — Controladores de borde ESPHome |
| Vilros Raspberry Pi 4 Model B (4GB kit) | 1 | Disponible | Tenjo — Servidor central Home Assistant OS + MQTT |
| Raspberry Pi Zero 2 W | 1 | Disponible | Tenjo — Nodo auxiliar / gateway de respaldo |
| Cajas TICONN IP67 | 2 | Operacionales | Tenjo — Gabinetes estancos para electrónica |
| All American 1941X (41 qt / 39 L) | 1 | Comisionamiento declarado completo (propietario, 2026-12-01); registros pendientes | Tenjo — Esterilizador no eléctrico (autoclave) |
| Estufa Industrial a Propano (2 quemadores) | 1 | Operacional | Tenjo — Fuente térmica para esterilización |
| Malla radiante QuietWarmth (90W, 120V) | 1 | Disponible | Tenjo — Calefacción para incubación |
| Cable calefactor silicona + fibra de carbono 5,2 m (110/220 V, 33 Ω/m) | 2 | Disponible | Tenjo — Calefacción de la incubadora nueva (80 × 60 × 100 cm); datos del anuncio, pendiente de medir resistencia |
| Racks metálicos y Mesón inox 1.50 m | 4 | Operacionales | Tenjo — Almacenamiento vertical y área de trabajo limpio |

---

## SENSORES — LECTURAS DE REFERENCIA

*(Actualizar con lecturas reales del cuidador)*

| Sensor | Última lectura | Fecha/Hora | Notas |
|---|---|---|---|
| Inkbird IBS-TH2 Plus (HR) | — | — | Fuente de verdad hasta SHT3x |
| Inkbird IBS-TH2 Plus (T°) | — | — | — |
| VIVOSUN H05 (HR) | ~~NO USAR~~ | — | Sesgo +30–35% — descartado |

**Punto de rocío calculado:** — (requiere T° y HR reales)

---

## LOTE 1 SHIITAKE — 30 bolsas (DEC-033)

**Plan vigente:** 30 bolsas de 2,0 kg antes de inocular + 200 g de spawn, 66 kg finales; receta DOC-0127. [DOC-0162](06_operations/ficha_piloto_shiitake_30_bolsas_v1.md) propone simplificar la preparación, las mediciones y el montaje (DEC-034; el PR #563 que la contiene se fusionó el 2026-12-01, pero la entrada conserva el estado «Propuesta» y falta que el propietario lo confirme). No se declara ninguna compuerta cerrada ni lote inoculado. El siguiente párrafo y cantidades de cuatro bolsas se conservan como antecedente histórico y no describen el plan vigente.

### Antecedente: microlote documental 2026-10-28

**Estado:** receta de trabajo registrada, pendiente de liberación física y microbiológica; **no sembrado** según la evidencia disponible en este repositorio. Se propone un primer microlote de **4 bolsas × 2,5 kg de sustrato húmedo antes del spawn**, y **250 g de spawn de grano por bolsa** (≈2,75 kg finales por bolsa). Fórmula con humedades supuestas de 8% pellets y 12% salvado: **3,44 kg pellets, 900 g salvado, 40 g Ca(OH)₂ y 5,616 L de agua** para 10 kg de sustrato antes de inoculación; después 1 kg de spawn total. **60% humedad base húmeda** y **10% spawn respecto de sustrato húmedo preinoculación**.

- **Receta candidata:** `02_substrates/shiitake_pellets_microlote_receta_v1.md` (DOC-0127).
- **Procedimiento, ficha por bolsa y compuertas:** `06_operations/shiitake_microlote_pellets_sop_v1.md` (DOC-0128).
- **Fuente externa:** manual Monte Jongas, transcrito en DOC-0125; auditoría en DOC-0126.
- **No liberado:** validar pellets y su composición, humedad real, pH, spawn, inoculación aséptica y **ciclo del 1941X a la altitud de Tenjo para esa carga**, con temperatura de producto documentada. 15 psi del manual no garantiza 121 °C a esta altitud; 90–120 min no se aprueban automáticamente.
- **Escala del lote 1:** DEC-033 aprueba 30 bloques × 2,0 kg; DOC-0122 v2 y DOC-0123 gobiernan las compuertas. Cuatro bolsas son antecedente, no lote 1 ni validación representativa. Revisar DEC-023 antes de superar cuatro bolsas o calificar 30.

**Actualización 2026-12-01:** el propietario declaró el 2026-12-01 que el comisionamiento del 1941X está completo; los registros de G1–G5 (manometría, penetración térmica, asepsia, pureza/vigor, capacidad) no se han incorporado al repositorio. Para cerrar la matriz y liberar la inoculación productiva del lote 1, adjuntar a `06_operations/operational_commissioning.md` la ficha de cierre de cada requisito: ciclo validado (presión, temperatura de producto medida, tiempo, carga representativa), indicadores usados y resultado A/B y C. Mientras falten, la restricción de `FARM_BRAIN.md` («no producir bloques suplementados hasta validar…») sigue vigente.

**Revisión documental 2026-11-03 — No-Go:** los cinco requisitos G1–G5 siguen pendientes de demostración: seguridad/manometría, penetración térmica, integridad/asepsia A/B, pureza/vigor C y capacidad/rol del 1941X. Criterios, procedencia, límites y ficha de cierre en la [matriz de commissioning](06_operations/operational_commissioning.md#matriz-de-demostración-go--no-go--1941x-y-shiitake). No se recibieron certificados, curvas ni resultados PQ-2 con los hallazgos; esta incorporación no es una visita ni un resultado de campo. **Próxima dependencia:** reunir manual aplicable al equipo, identificación de componentes e informe/calibración para revisión de G1 antes de ensayos presurizados; responsable de coordinación: Sebastián, con servicio competente. G2–G4 requieren protocolo de ensayo aprobado; G5 debe resolverse antes de comprometer capital comercial.

## ESPECIFICACIÓN AMBIENTAL DEL LOTE 1

DEC-033 aprobó 22 °C de aire, histéresis 0,5 °C y alarma de aire a 28 °C como parámetros del piloto; las bandas de fructificación siguen pendientes. *Lentinula edodes* presenta clases térmicas de cepa y respuestas de inducción distintas; los rangos de literatura en `01_species/lentinula_edodes.md` sirven para diseñar el piloto, no para controlar producción sin una especificación versionada.

| Variable | Estado actual | Condición para aprobar |
|---|---|---|
| Temperatura de incubación y maduración | Incubación: 22 °C, histéresis 0,5 °C (DEC-033); maduración por observar | Prueba de cámara y caracterización de cepa |
| Temperatura y método de inducción | Pendiente | Criterio de madurez definido y respuesta documentada de la cepa |
| HR de fructificación | Pendiente | Piloto instrumentado y verificación del sensor principal |
| CO₂ y FAE | Pendiente | Volumen efectivo y caudal medidos; respuesta morfológica registrada |
| Luz | Pendiente | Especificación de cepa/proveedor y prueba local |
| Criterio de cosecha | Pendiente | Estándar comercial y de calidad definido antes de la primera fructificación |

Antes de inocular, `06_operations/quality_control.md` exige spawn trazable, formulación aprobada y ciclo de autoclave validado con carga representativa. Antes de inducir, el lote debe tener un criterio de madurez documentado. El choque frío no se presume obligatorio.

Especificación del lote 1: `06_operations/lote1_shiitake_especificacion_ambiental.md` (`DOC-0122`), **versión 2 aprobada el 2026-12-01 (DEC-033)**: piloto de 30 bloques de 2,0 kg, receta DOC-0127, 10 % de spawn, aire a 22 °C ± 0,5 °C como parámetro piloto. La cepa de Fungiilab es **no identificada** (DEC-019): la clase térmica se caracteriza en el piloto y la banda de incubación es una propuesta provisional. El protocolo del piloto de incubación está en `06_operations/piloto_shiitake_incubacion_protocolo.md` (`DOC-0123`); el firmware exige pasar los valores aprobados como sustituciones de compilación; sigue pendiente de banco y no comisionado.

---

## LOTES ACTIVOS

*Sin lotes activos. Iniciar registro en formato abajo cuando arranque producción.*

### Plantilla de lote activo

```
**Lote ID:** SDP-AAMMDD-SHI-Rnn (generado por Setas OS; bolsas -Bnn, DEC-030)
**Fecha inoculación:** YYYY-MM-DD
**Cepa / proveedor:** [Identificación trazable]
**Sustrato:** Referencia a receta versionada (p. ej., DOC-0127) y masas reales seca/húmeda
**Tratamiento:** Ciclo de esterilización validado — referencia del ciclo
**Spawn:** Z g = Y% del denominador declarado (p. ej. peso húmedo del sustrato antes de inocular)
**Contenedor:** [Bolsa | Tote | Block] — dimensiones
**Ubicación:** [Martha Tent | CLOUDLAB 844 — posición]

**Estado actual:** [Colonización | Fructificación — flush #N | Completado]
**Días desde inoculación:** N
**Contaminación detectada:** Sí / No — descripción si aplica

**Lecturas sensor (hoy):**
- T°: XX°C
- HR: XX%
- CO₂: XXXX ppm

**Próxima acción:** [Descripción] — Fecha
```

---

## PENDIENTES CRÍTICOS

*Tabla conciliada el 2026-12-23 con los registros de este repositorio, sin visita ni dato nuevo de campo. Las fechas son las originales; las vencidas necesitan fecha nueva o cierre del responsable.*

| Tarea | Responsable | Fecha límite | Estado |
|---|---|---|---|
| Recepción física de activos de cultivo en Tenjo | Sebastián / cuidador | 2026-08-14 | ✅ Completado |
| Poner en marcha RPi4 + Home Assistant OS con backup local | Sebastián | 2026-09-10 | ⚠️ Vencida; último estado registrado: en curso |
| Comparación cruzada de sensores SHT45, SHT3x e Inkbird en banco | Sebastián | 2026-09-12 | ⚠️ Vencida; los SHT45 figuran sin conectar (2026-11-11) |
| Calibrar MH-Z19C y SCD30 con ABC=OFF y compensación barométrica de 2600 m | Sebastián | 2026-09-15 | ⚠️ Vencida; sin registro de calibración |
| Incorporar los registros del comisionamiento del All American 1941X (declarado completo el 2026-12-01): curvas de penetración y evidencia de G1–G4 | Sebastián / cuidador | 2026-09-20 | ⚠️ Vencida; registros pendientes |
| Confirmar en Tenjo presencia, masa, temperatura y condición del spawn de *P. djamor*, *H. erinaceus* y *P. ostreatus* | Cuidador | Próxima visita | ⏳ Sin confirmar |
| Recibir spawn de *Lentinula edodes* de Fungiilab con lote, fecha de elaboración y condición de recepción (cepa no identificada admitida en el lote 1, DEC-019) | Sebastián | 2026-09-25 | ⚠️ Vencida; sin recepción al 2026-12-01 |
| Definir formulación del lote 1 | Sebastián | — | ✅ Cerrada el 2026-12-01: DOC-0127 (DEC-033). Pendiente medir humedad y pH con los insumos reales |
| Esterilizar e inocular el lote 1 (código `SDP-AAMMDD-SHI-Rnn` generado por Setas OS, DEC-030) | Sebastián / cuidador | Tras cerrar G1–G4 | Bloqueado |

---

## INCIDENTES ACTIVOS

*Sin incidentes activos.*

### Plantilla de incidente

```
**Incidente ID:** INC-YYYY-MM-NNN
**Detectado:** YYYY-MM-DD HH:MM
**Síntoma:** Descripción de lo observado
**Hipótesis:** Causa probable
**Acción tomada:** Descripción
**Estado:** Abierto / Resuelto
**Resolución:** Descripción (si cerrado)
**→ Lección aprendida:** LESSONS_LEARNED.md #L-NNN (si aplica)
```

---

## INSTRUCCIONES PARA EL CUIDADOR (HOY)

*(Actualizar instrucciones específicas aquí para la persona que visita el cultivo físicamente)*

**Visita programada:** Por confirmar

**Acciones esta visita:**
1. Registrar lectura Inkbird (HR y T°) en este archivo
2. Verificar que VIVOSUN H05 está encendido y produciendo niebla
3. Confirmar que Martha Tent no tiene signos de contaminación visual (manchas verdes/negras)
4. Fotografiar estado general y enviar a Sebastián via WhatsApp

**Señales de alarma — contactar a Sebastián inmediatamente si:**
- Manchas de color (verde, negro, naranja) en el sustrato
- Olor a fermentación o podrido
- Temperatura <15°C o >32°C según Inkbird
- Humidificador no produce niebla

---

*Este archivo es la interfaz operacional con el cuidador in situ.*
*Para contexto estratégico → `FARM_BRAIN.md`*
*Para decisiones técnicas → `DECISIONS.md`*
*Para lecciones de lotes pasados → `LESSONS_LEARNED.md`*
