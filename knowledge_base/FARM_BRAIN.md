---
title: Farm Brain — Setas de la Peña
document_id: DOC-0049
category: project
load_priority: always
last_reviewed: 2027-01-02
confidence: high
status: active
---

# Setas de la Peña — Farm Brain

**Ubicación:** Tenjo, Cundinamarca, Colombia (~2600 m s.n.m.)
**Piloto a escala:** caseta en la terraza de Bogotá, con CLOUDLAB 844 y Martha Tent (propietario, 2027-01-02). No es la instalación de producción. [DOC-0220](04_facility/caseta_piloto_acondicionamiento.md)
**Operación:** Remota (Sebastián) + cuidador físico. Comunicación mediante SOPs + Home Assistant.

---

## Estado Actual del Cultivo

| Módulo | Cámara | Estado | Especies |
|---|---|---|---|
| Prototipo | Terra Fungus Martha 63" | Operacional / validación ambiental | L. edodes / I+D |
| Producción | CLOUDLAB 844 (4×4 ft) | Operacional / comisionamiento ambiental | L. edodes |
| Incubación modular | Cajas 60 × 40 × 40–41 cm | Calificación autorizada por DEC-015; compra en volumen bloqueada | L. edodes |

**Especie prioritaria:** *Lentinula edodes* (shiitake) — Fase 1.
**Plan del piloto:** 30 bolsas de 2 kg + 200 g de spawn (DEC-033). [Ficha DOC-0162](06_operations/ficha_piloto_shiitake_30_bolsas_v1.md) propone simplificación de comisionamiento, medidas e incubadora mediante DEC-034 (estado «Propuesta», por confirmar). Se conservan las condiciones de seguridad y validación de carga; no se presume ejecución.

**Estado de producción:** Preproducción; 0 lotes activos según el último registro disponible. El primer lote depende de spawn viable y trazable (cepa no identificada permitida solo en lote 1 por DEC-019), verificación de la receta aprobada (DOC-0127, DEC-033) con los insumos reales y ciclo de autoclave comisionado y validado. Sobre los cinco requisitos de la [matriz Go / No-Go del 1941X y shiitake](06_operations/operational_commissioning.md#matriz-de-demostración-go--no-go--1941x-y-shiitake), el propietario declaró el 2026-12-01 que el comisionamiento del 1941X está completo; los registros de G1–G5 (manometría, penetración térmica, asepsia, pureza/vigor, capacidad) no se han incorporado al repositorio; hasta adjuntarlos la matriz no se da por cerrada; detalle y siguiente dependencia en `CURRENT_OPERATIONS.md`. Se añade la matriz dentro de C2 para reunir evidencia y evitar duplicar criterios en los resúmenes.
**Material biológico (último registro; presencia y condición por confirmar en Tenjo):** ~2.0 kg P. djamor, ~2.0 kg H. erinaceus, ~2.0 kg P. ostreatus (spawn en refrigeración 2–4 °C para caracterización y pruebas auxiliares de cámara). ⚠️ *P. djamor* a 2–4 °C está fuera de su referencia de conservación (15–18 °C, guide_002 — `01_species/pleurotus_djamor.md`); verificar viabilidad antes de usarlo y trasladarlo a 15–18 °C si sigue en stock (hallazgo de auditoría 2026-11-28; estado físico no reverificado).
**Sustrato del lote 1:** receta DOC-0127, aprobada por DEC-033: pellets de madera dura + salvado de trigo, con Ca(OH)₂. Sin validar en Tenjo (humedad, pH y ciclo térmico). Esterilización obligatoria.
**Capacidad actual validada:** 0 kg/mes. No proyectar capacidad comercial hasta completar los primeros ciclos documentados.

> Qué falta para inocular el lote 1 → `06_operations/arranque_lote1_checklist.md`
> Parámetros por especie → `01_species/lentinula_edodes.md`
> Recetas de sustrato → `02_substrates/substrate_library.md`
> Especificación de incubación → `04_facility/incubation.md`
> Plan de calificación → `10_ai_workflows/OAP-0001-modular-incubation-validation.md`

---

## Hardware Crítico (Bogotá y Tenjo)

| Función | Equipo | Estado documental / físico |
|---|---|---|
| Humidificación producción | AC Infinity CloudForge T7 (15 L) | Operacional; piloto de Bogotá, por verificar en sitio |
| Humidificación prototipo | VIVOSUN AeroStream H05 (5 L) | Operacional; piloto de Bogotá, por verificar en sitio (solo modo manual; sensor integrado descartado) |
| Extracción / FAE | AC Infinity Cloudline H4 IP65 ×2 | Operacionales; piloto de Bogotá, por verificar en sitio |
| Sensor T/HR producción | Klanata SHT45 (sonda inox IP67) + SHT3x ×2 | Klanata disponible; SHT3x operacionales en Tenjo |
| Sensor T/HR incubación | Sensirion SHT45 Breakouts ×2 | Disponibles en Tenjo para banco de pruebas |
| Sensor CO₂ | Sensirion SCD30 ×2 + EC Buying MH-Z19C | Disponibles en Tenjo (compensación 2600m; ABC=OFF) |
| Termohigrómetro verificación | Inkbird IBS-TH2 Plus ×2 | Operacionales; piloto de Bogotá, por verificar en sitio (referencia cruzada Bluetooth) |
| Microcontroladores de borde | ESP32-WROOM-32 ×3 en TICONN IP67 | Operacionales en Tenjo con ESPHome |
| Hub central | Vilros RPi4 Model B (4GB) + RPi Zero 2 W | Disponibles en Tenjo para Home Assistant OS |
| Esterilización | All American 1941X (39 L) + Estufa Propano | En Bogotá (garaje), por ahora; comisionamiento declarado completo por el propietario (2026-12-01), registros pendientes de incorporar |
| Calefacción incubación | QuietWarmth Malla Radiante (90W) + PTC externo | Malla disponible; plenum PTC en desarrollo |

> Arquitectura ESPHome/HA → `05_equipment/environmental_control.md`
> Inventario técnico detallado → `05_equipment/hardware_inventory_august_2026.md`

---

## Restricciones Críticas — No Olvidar

- **H05:** no usar su lectura de HR como variable de control.
- **Sustrato suplementado para shiitake:** no producir hasta validar tratamiento térmico de la carga real.
- **FAE/CO₂:** no existe umbral o ciclo aprobado para shiitake en los módulos del proyecto.
- **SCD30:** usar altitud fija de 2600 m o presión ambiente válida; no aplicar ambas compensaciones simultáneamente.
- **SHT45:** usar membrana PTFE o capuchón equivalente y verificarlo después de condensación o exposición prolongada a HR extrema.
- **DS18B20:** comparar juntos durante 48–72 h y registrar offsets antes de interpretar el mapa térmico.
- **Autoclave:** no producir bloques suplementados hasta validar temperatura, presión, tiempo y penetración térmica.
- **Incubación modular:** la caja secundaria no opera hermética; los parches filtrantes deben quedar libres y el calor/CO₂ deben disiparse.
- **Drenaje:** no usar “MERV-13” como malla de drenaje. El prototipo base usa rejilla + bandeja removible y permanece seco.
- **Calefacción:** ESPHome no sustituye termostato físico, fusible térmico, protección de circuito e interbloqueo de ventilador.
- **RETIE:** revisar protección diferencial y condiciones de instalación antes de energizar en ubicación húmeda o mojada.
- **Compra:** máximo tres cajas de muestra hasta aprobar todos los gates.

---

## Bottlenecks Actuales

1. **Compra en volumen de incubación bloqueada:** falta validar arquitectura ventilada, tapa/junta, aislamiento, mapa térmico/CO₂, limpieza, fluencia mecánica, seguridad eléctrica, proveedor y costo total.
2. **Perfil térmico del sitio:** faltan al menos 14 días de datos del recinto candidato en Tenjo.
3. **Banco de prueba de incubación:** faltan tres muestras, SHT45 protegido, tres DS18B20, CO₂ temporal y calefactor protegido.
4. **Spawn de shiitake:** Fungiilab es el proveedor del lote 1, con cepa y clase térmica no identificadas (DEC-019). Sin recepción registrada al 2026-12-01.
5. **Autoclave:** comisionamiento declarado completo (2026-12-01); falta incorporar los registros de G1–G5 y el ciclo validado (presión, temperatura de producto, tiempo, carga) para liberar el lote 1.
6. **Formulación del lote 1:** seleccionada (DOC-0127, DEC-033); falta verificar humedad, pH y origen de la madera con los insumos reales.
7. **Materiales e instrumentos:** faltan pellets, la cal hidratada de la receta y los instrumentos de pesaje, pH y temperatura de producto (`06_operations/arranque_lote1_checklist.md`).

---

## Prioridades Hasta Lote 1

**Orden de dependencia actualizado 2026-08-05:**

1. Solicitar cotización y comprar **tres muestras**, no volumen:
   - Estra 60 × 40 × 41 cm + tapa como candidato principal;
   - PlastiMarket PS6040 como comparación;
   - una tercera referencia solo si cumple ficha mínima.
2. Conseguir para el prototipo:
   - junta EPDM reemplazable y cierres de compresión;
   - aislamiento exterior desmontable, lavable y separado del PTC;
   - rejilla y bandeja removible;
   - SHT45 protegido, tres DS18B20 y SCD30 temporal;
   - PTC externo, ventilador, termostato físico, fusible térmico, protección de circuito e interbloqueo.
3. Registrar el recinto de Tenjo durante al menos 14 días.
4. Ejecutar gates:
   - documental;
   - mecánico inicial de siete días;
   - fluencia de 30 días o ciclo completo;
   - 30 ciclos de limpieza;
   - térmico;
   - gas/ventilación;
   - condensación/sensores;
   - eléctrico/RETIE;
   - operación;
   - proveedor/recepción;
   - costo total.
5. Retener una unidad patrón y acordar control de cambios del proveedor.
6. Recibir el spawn de Fungiilab con lote, fecha de elaboración y condición de recepción (DEC-019).
7. Incorporar los registros del comisionamiento del 1941X y validar una carga representativa de bloques de 2,0 kg.
8. Medir humedad y pH de la receta DOC-0127 con los insumos reales (formulación ya definida por DEC-033).

---

## Gate de Compra de Incubación

Estado: **NO APROBADO**.

La compra superior a tres cajas requiere:

- tres muestras aprobadas;
- torre de tres unidades cargada sin deformación funcional en la pantalla inicial;
- fluencia mecánica aprobada durante 30 días o un ciclo biológico completo;
- 30 ciclos de limpieza sin daño de caja/junta;
- ΔT base–centro–tope ≤2 °C durante ≥95% de intervalos en el ensayo provisional, interpretado con offsets registrados;
- perfil de CO₂ sin acumulación monotónica frente a referencia abierta;
- ausencia de agua libre sobre bolsas/electricidad;
- pruebas de fallo eléctrico y revisión RETIE aplicable aprobadas;
- unidad patrón, inspección de recepción y control de cambios establecidos;
- costo total por torre y repuestos cotizados;
- primer ciclo biológico revisado;
- decisión posterior que autorice escala.

Ver criterios completos en `04_facility/incubation.md`, ejecución en `10_ai_workflows/OAP-0001-modular-incubation-validation.md` y candidatos en `07_business/suppliers.md`.

---

## Roadmap

| Fase | Estado | Hito clave |
|---|---|---|
| Fase 0 — Preparación | Actual | Autoclave comisionado + prototipo de incubación calificado + sustrato piloto |
| Fase 1 — Shiitake piloto | Pendiente | Primeros bloques de L. edodes con trazabilidad completa |
| Fase 2 — Escala | Tras ciclos validados y decisión posterior | Compra modular en volumen y cadencia escalonada |
| Fase 3 — Lab | 2027+ | LAF + spawn propio + líneas de valor agregado |

---

## Decisiones y Estados Relevantes

| Fecha | Registro |
|---|---|
| Jun 2026 | ESP32 + ESPHome seleccionados como arquitectura modular de control |
| Jun 2026 | Lectura integrada del H05 descartada como sensor de control |
| Jul 2026 | *L. edodes* establecido como especie prioritaria de arranque |
| Jul 2026 | DEC-014 (activa): laboratorio limpio de Bogotá en la terraza |
| Jul 2026 | DEC-015 autoriza únicamente tres prototipos de incubación y su calificación |
| Ago 2026 | Estra identificada como candidato mecánico para muestra, sin aprobación sanitaria/térmica |
| Oct 2026 | DEC-019 acepta cepa no identificada solo en el lote 1 |
| Dic 2026 | DEC-033 fija el lote 1: 30 bloques de 2,0 kg con la receta DOC-0127 |

---

*Actualizar cuando cambien: equipos, especies activas, blockers, prioridades, gates o decisiones mayores.*
*Última actualización: 2026-12-23 (conciliación documental, sin dato nuevo de campo).*
