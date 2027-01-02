---
title: "Shiitake — Receta de microlote con pellets de madera dura v1"
document_id: DOC-0127
category: substrates
load_priority: selective
status: active
last_reviewed: 2027-01-02
confidence: experimental
primary_sources:
  - "Monte Jongas, Sustrato de shiitake con pellets de madera dura, octubre de 2026 (manual recibido, 13 páginas)"
related_documents:
  - manual_monte_jongas_shiitake_pellets_transcripcion_2026-10-27.md
  - ../09_research/auditoria_manual_shiitake_pellets_monte_jongas_2026-10-27.md
  - ../06_operations/shiitake_microlote_pellets_sop_v1.md
  - ../06_operations/quality_control.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - sterilization.md
  - supplementation.md
---

# Identidad, origen y estado

> **Aprobada el 2026-12-01 como formulación del lote 1 (DEC-033):** misma composición, aplicada a 30 bloques de 2,0 kg de sustrato antes de inocular con 10 % de spawn. Las cantidades de esta hoja corresponden a las 4 bolsas de 2,5 kg; para el lote 1 se recalculan con los mismos porcentajes. Sigue sin validar en Tenjo: pH, humedad real, origen de la madera y ciclo térmico se verifican antes de inocular.

**Receta candidata de trabajo para el primer microlote de siembra de shiitake en Setas de la Peña; v1 / 2026-10-28.** Adaptación operativa de la guía **Monte Jongas** recibida por el proyecto, con su autoría preservada. La transcripción fiel de la fuente y la auditoría están vinculadas arriba.

**Adoptada como referencia de formulación y preparación; NO validada en Tenjo ni liberada para inoculación.** La instrucción de actualizar el repositorio no constituye medición de pH, comprobación de origen de la madera, comisionamiento térmico, aceptación de spawn ni aprobación de parámetros de incubación.

**Alcance de las cantidades históricas de esta hoja:** 4 bolsas de 2,5 kg antes de inocular y 250 g de spawn por bolsa, 2,75 kg inoculada. El lote 1 aprobado por DEC-033 es de 30 bloques de 2,0 kg + 200 g de spawn; rige DOC-0122 v2. [DOC-0162](../06_operations/ficha_piloto_shiitake_30_bolsas_v1.md) contiene la hoja de ejecución escalada propuesta por DEC-034. La composición no cambia. El ciclo térmico se califica para la carga real.

# Composición y denominadores

> **Abastecimiento (2026-12-23):** Bodega no registra cal hidratada. Lo registrado es cal viva (CaO, `CON-MIN-QUICKLIME-001`), que **no es intercambiable** con el Ca(OH)₂ de esta receta, y carbonato de calcio. Ver [Arranque del lote 1 §2](../06_operations/arranque_lote1_checklist.md#2-la-cal-el-inventario-no-tiene-la-que-pide-la-receta).


- **Base seca de la mezcla lignocelulósica/nutritiva:** pellets **80%** + salvado de trigo **20%** = 100% de la mezcla base seca.
  > **Respaldo del 20 %, registrado el 2027-01-02 — no cambia la formulación.** El único ensayo localizado con curva completa de suplementación sobre aserrín (Moonmoon et al. 2011, *Saudi J Biol Sci*, siete niveles de 10 a 40 %) sitúa el máximo de rendimiento en **25 %** de salvado de trigo, con meseta de 20 a 30 %: el 20 % de esta receta cae **dentro** de la meseta, no en su óptimo. No existe **ningún estudio Tier 1 que mida contaminación frente a nivel de suplementación**, así que quedarse en 20 % en vez de subir a 25 % es una **decisión de riesgo declarada, no un óptimo de rendimiento** (SH21). El mismo ensayo muestra que el salvado de **arroz** rinde consistentemente menos que el de trigo, lo que respalda conservar trigo aquí. Antes de mover este porcentaje hay que cerrar SH05 (temperatura real en el núcleo del bloque a 74 kPa): el riesgo de contaminación que justificaría el techo depende de si el ciclo esteriliza de verdad.
- **Ca(OH)₂:** **1% sobre el peso SECO de la mezcla base**; NO forma parte del 100% anterior. Se trata de *cal hidratada*, distinta del carbonato de calcio (CaCO₃) y del yeso (CaSO₄).
  > **Estado de la evidencia de esta enmienda, verificado en fuentes primarias el 2027-01-02 — no cambia la formulación, pero es material para una decisión (SH10).** De las tres enmiendas cálcicas, **la que usa esta receta es la peor respaldada**: no se localizó **ningún estudio que ensaye Ca(OH)₂ a ~1 % con respuesta de rendimiento o EB**. En cambio, el **CaCO₃ a 0,2–0,6 %** tiene dosis-respuesta revisada por pares sobre aserrín de roble —EB de 62,3 % sin carbonato a **90,6 % con 0,4 %**— con el 1 % fuera del rango ensayado (Royse & Sánchez-Vázquez, *Bioresource Technology* 2003;90(2):225–228), y el **yeso a 1–3 %** tiene mecanismo establecido: precipita el oxalato soluble tóxico y el crecimiento micelial sube 32 % (Li et al. 2022, *Appl Microbiol Biotechnol* 106(7):2677–2688). **Ninguna publicación accesible reporta el pH de una mezcla de pellet + salvado + 1 % Ca(OH)₂, ni antes ni después del autoclave**; esa parte solo la cierra una medición propia.
  >
  > **Por qué esto no es académico:** [Bodega no registra cal hidratada](../06_operations/arranque_lote1_checklist.md#2-la-cal-el-inventario-no-tiene-la-que-pide-la-receta) — tiene cal viva (CaO), que no es intercambiable, y carbonato de calcio. Así que la elección entre comprar Ca(OH)₂ o reformular hacia el carbonato que ya está en inventario coincide con la enmienda mejor respaldada y a dosis menor. **Cambiar la enmienda o su dosis modifica la formulación aprobada por DEC-033 y requiere autorización del propietario**; esta nota registra la evidencia, no la decisión.
- **Humedad del sustrato antes de inocular:** **60% base húmeda**, de la masa total del sustrato hidratado, incluido el aditivo mineral; la humedad real depende de materias primas y agua medida.
- **Spawn:** **10% del peso húmedo del sustrato antes de inocular**. 1 kg spawn / 10 kg sustrato = 10%. La proporción en la bolsa ya inoculada es 1/11 = **9,09% del peso final**, otra base que debe identificarse siempre.
- **La guía presupone:** pellets con 8% de humedad inicial, salvado con 12% y cal seca; son **supuestos pendientes de medición**.

| Insumo tal como llega | Lote de 4 bolsas | Por bolsa | Nota |
|---|---:|---:|---|
| Pellets de madera dura | **3.444 g** (redondeo 3,44 kg) | **861 g** | 8% humedad supuesta |
| Salvado de trigo | **900 g** | **225 g** | 12% humedad supuesta |
| Cal hidratada Ca(OH)₂ | **39,6 g** (redondeo 40 g) | **9,9 g** | 1% base seca excl. cal |
| Agua por añadir | **5.616 mL** (redondeo 5,6 L) | **1.404 mL** | Meta, ajustar con mediciones |
| Sustrato listo (sin spawn) | **10.000 g** aprox. | **2.500 g** | 60% humedad teórica |
| Spawn | **1.000 g** | **250 g** | 10% del sustrato húmedo |
| Bolsa inoculada | **11.000 g** aprox. | **2.750 g** | Resultado al inocular |

Valores exactos sin redondeo calculados de 10 kg de sustrato teórico y las humedades supuestas: pellet 3,443823 kg, salvado 0,900090 kg, cal 0,039604 kg, agua 5,616483 kg. Los redondeos del manual son tolerables a escala de ensayo; anotar pesos reales y desviaciones.

## Recalcular cuando cambie la humedad de los insumos

Usar masas expresadas en kg y humedades como fracciones (ej. 8% = 0,08):

1. `masa_seca_total = 10 × (1 − 0,60) = 4 kg`.
2. `mezcla_base_seca = 4 / 1,01`.
3. `pellets_tal_como_vienen = mezcla_base_seca × 0,80 / (1 − humedad_pellets)`.
4. `salvado_tal_como_viene = mezcla_base_seca × 0,20 / (1 − humedad_salvado)`.
5. `cal_seca = mezcla_base_seca × 0,01`.
6. `agua_a_añadir_kg = 10 − pellets_tal_como_vienen − salvado_tal_como_viene − cal_seca`.

**Regla 1,30 L/kg de pellets:** solo corresponde a pellets al 8% llevados aisladamente a 60% de humedad. **No es la proporción de agua de toda la fórmula con salvado.** Para pellets con distinta humedad, recalcular. Medir humedad gravimétricamente si hay horno, balanza y procedimiento aptos; si solo se estima, consignar "estimada". La prueba del puño únicamente complementa el cálculo.

## pH y tratamiento: referencias no aprobadas

- **Meta indicada por Monte Jongas:** pH húmedo **5,5–6,0**. **No se ha demostrado** que 1% Ca(OH)₂ produzca ese rango con agua, pellets y salvado reales. Medir pH con método registrado y medidor verificado; no adicionar más cal por intuición.
- **Tratamiento indicado por Monte Jongas:** 121 °C y **90–120 min**; el manual lo asocia a **15 psi**. Esos tiempos/presión constituyen una referencia de la fuente, **no un ciclo validado**. En Tenjo (~2.600 m) 15 psi manométricos **no garantizan 121 °C**. Procedimiento, presión compatible con altitud, purga, límite del fabricante, temperatura en producto y tiempo suficiente dependen del comisionamiento del All American 1941X (`sterilization.md`, `../06_operations/operational_commissioning.md`). **No inocular mientras la compuerta térmica esté abierta.**
- **Incubación indicada por la fuente:** 20–25 °C en oscuridad o penumbra; es referencia editorial, **no setpoint activo** del piloto con cepa no identificada. DOC-0122 y sus compuertas gobiernan el control ambiental.
- **Inducción/fructificación indicadas por la fuente:** choque/remojo de 12–24 h; 15–21 °C y 85–90% HR. Son referencias sujetas a madurez real del bloque y clase térmica de cepa; **no presuponer choque obligatorio** ni abrir bolsas por tiempo de calendario.

# Materias primas y límites

Pellets: confirmar **madera dura de especie/procedencia conocida, sin tratamientos, aromas, adhesivos, conservantes o coníferas**, mediante etiqueta/ficha/lote; que se vendan para asador NO demuestra estos atributos. Salvado fresco no rancio; spawn sano, identificado al menos por especie/proveedor/lote, fecha de elaboración y estado de recepción (DEC-019 permite cepa "no identificada" para lote 1, pero no elimina trazabilidad). Bolsas de PP con filtro y evidencia de compatibilidad con proceso, masa y sellado.

**Aserrín común:** opción de la guía, pero **otro lote/versión** por su humedad variable y geometría. No sustituir pellets en algunas bolsas del microlote basal sin declararlo como comparación experimental separada.

# Cómo ejecutar y registrar

Ejecutar exclusivamente mediante `../06_operations/shiitake_microlote_pellets_sop_v1.md`, `../06_operations/quality_control.md` y registro en `../06_operations/batch_tracking.md`. No asignar ID de lote real, fecha efectiva, disponibilidad de spawn o ciclo validado hasta que exista evidencia del campo.

# Pendientes de aprobación y promoción

- Proveedor/especie de madera y ficha de pellets; porcentajes de humedad medidos.
  - Candidato reportado (2026-10-31, DOC-0130): saco de 15 kg de pélet de *Acacia mangium* de Mandra Renovable (Cogua). Antes de comprar hay que confirmar por escrito especie única, corteza <10 % sin hojas, ausencia de aglutinantes, y humedad y diámetro del lote. Su compatibilidad con shiitake no está verificada; la revisión del 2026-11-07 no halló ensayos publicados de *L. edodes* en *A. mangium* (`../../docs/research/acacia_nogal_shiitake_research_2026-11-07.md`, AB10). Si se usa, se registra como especie de madera del microlote, no como cambio de receta.
- Decisión sobre conservar Ca(OH)₂ al 1% tras la medición del pH; cualquier cambio origina v2 con sus nuevas cuentas.
  - Conflicto registrado (DOC-0130, SH10): un reporte externo afirma que 1 % de Ca(OH)₂ da un pH de mezcla de 9,8–10,5. Esa cifra es modelada, no medida, y DOC-0126 cita un ensayo con 1–5 % de cal hidratada en *L. edodes* (Li et al. 2023, *Front. Microbiol.* 14:1290180, doi 10.3389/fmicb.2023.1290180: subieron polisacáridos y enzimas; el resumen no reporta pH ni BE; DOC-0165). Opción exploratoria pendiente de aprobación: 2 bolsas con 1 % Ca(OH)₂ y 2 con 1 % CaCO₃ (sin yeso), todo lo demás igual. Con n = 2 por grupo solo da una señal.
- Aceptación de dosis 10% y tipo real de spawn; si el lote usa spawn distinto, revisar el diseño.
- Validación del ciclo del 1941X para **esa carga** de bolsas y demostración de manipulación aséptica.
- Definición ambiental por lote y verificación de preparación de la incubadora.
- Solo datos repetidos de lotes autorizan promover la receta a baseline validado para Tenjo.
