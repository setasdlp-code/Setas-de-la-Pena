---
title: "Arranque del lote 1 — qué falta para inocular"
document_id: DOC-0175
category: operations
load_priority: always
status: active
confidence: high
last_reviewed: 2027-01-02
related_documents:
  - lote1_shiitake_especificacion_ambiental.md
  - ficha_piloto_shiitake_30_bolsas_v1.md
  - piloto_shiitake_incubacion_protocolo.md
  - shiitake_microlote_pellets_sop_v1.md
  - operational_commissioning.md
  - quality_control.md
  - ../02_substrates/shiitake_pellets_microlote_receta_v1.md
  - ../02_substrates/sterilization.md
  - ../metadata/consumables.yaml
  - ../metadata/equipment.yaml
  - ../CURRENT_OPERATIONS.md
  - ../DECISIONS.md
---

# Para qué sirve este documento

El lote 1 está aprobado (DEC-033) y el propietario confirmó el 2026-12-23 que todavía no hay ningún lote y que va a arrancar el primero. Lo que falta para inocularlo estaba repartido entre siete documentos: compuertas en [`quality_control.md`](quality_control.md), la matriz G1–G5 de [`operational_commissioning.md`](operational_commissioning.md#matriz-de-demostración-go--no-go--1941x-y-shiitake), trece compuertas físicas en [`piloto_shiitake_incubacion_protocolo.md`](piloto_shiitake_incubacion_protocolo.md), cantidades en [DOC-0162](ficha_piloto_shiitake_30_bolsas_v1.md) y [DOC-0127](../02_substrates/shiitake_pellets_microlote_receta_v1.md), e inventario en `../metadata/`. Ninguno respondía la pregunta de arranque: **qué hay que conseguir, medir o cerrar antes de poder inocular.**

Esta hoja reúne eso y nada más. No crea parámetros, no cierra compuertas, no autoriza compras ni inoculación, y no sustituye a los documentos que gobiernan cada punto: cada fila remite al suyo. Las cantidades salen de DOC-0162; las existencias, de `../metadata/consumables.yaml` y `../metadata/equipment.yaml` tal como están registradas hoy.

**Advertencia de lectura:** varias existencias están en estado `reported_*` o `needs_physical_count`, es decir, provienen de un recibo de compra y no de un conteo.

**Y en tres casos el registro empeoró (hallazgo del 2026-12-25).** Los pellets de madera, la cascarilla de arroz y el carbonato tenían conteo **verificado físicamente el 2026-08-14**; el 2026-11-02 una lista de compra del propietario los sustituyó y dejó el campo de verificación vacío: pellets de 3 paquetes a 1 kg, cascarilla de 15 kg a 5 kg, carbonato de 1 kg a 4 kg. El valor vigente es el de menor respaldo, lo que contradice la regla de `../AGENTS.md` de no elegir un valor por ser más reciente. **El faltante de pellets de esta hoja descansa sobre ese registro débil**, así que pesarlos no es trámite: es lo que decide cuánto hay que comprar. La cola de reconciliación ya lo pide (REC-CON-2026-11-02-001). Un faltante marcado aquí es documental: puede resolverse contando, o resultar mayor de lo que dice el registro. El consumo posterior a la compra no está reflejado (`reconciliation_queue`, REC-CON-2026-11-02-001).

# 1. Materiales del sustrato — 30 bloques de 2,0 kg

Cantidades de [DOC-0162 §1](ficha_piloto_shiitake_30_bolsas_v1.md) (humedades supuestas de 8 % en pellets y 12 % en salvado; si se miden otras, se recalcula con la fórmula de DOC-0127).

| Insumo | Necesario | Registrado en Bodega | Estado del registro | Falta |
|---|---:|---:|---|---|
| Pellets de madera dura | 20,663 kg | 1 kg (`CON-BULK-WOOD-PELLETS-001`) | Recibo, sin conteo; el registro anterior decía 3 paquetes | **≈19,7 kg** |
| Salvado de trigo | 5,401 kg | 10 kg (`CON-SUP-WHEAT-BRAN-001`) | Recibo, sin conteo | Alcanza si el conteo lo confirma |
| Cal hidratada, Ca(OH)₂ | 0,238 kg | **Ninguna entrada** | — | **Todo. Ver §2** |
| Bolsas PP con filtro | 30 | 100 (`CON-BAG-UNICORN-001`) | Conteo e identidad confirmados | Alcanzan; falta comprobar que admiten 2,2 kg |
| Agua | 33,699 kg | — | — | Según fuente analizada |
| Spawn de grano de *L. edodes* | 6,0 kg | Sin entrada en Bodega | `consumables.yaml` no registra ningún spawn, así que la ausencia no es un cero medido | **Todo** |

Sobre el spawn: el proveedor del lote 1 es Fungiilab, con cepa y clase térmica no identificadas (riesgo aceptado en DEC-019, solo para este lote). [DOC-0123 §2](piloto_shiitake_incubacion_protocolo.md) anota que tarda en entregar y recomienda pedirlo unas tres semanas antes de inocular, así que es el plazo más largo de esta lista y conviene iniciarlo primero. La recepción exige lote, fecha de elaboración, y fecha y condición de recepción; sin eso no se inocula (`quality_control.md`).

# 2. La cal: el inventario no tiene la que pide la receta

DOC-0127 especifica **cal hidratada, Ca(OH)₂**, y distingue expresamente ese compuesto del carbonato (CaCO₃) y del yeso (CaSO₄). El inventario registra otra cosa:

- `CON-MIN-QUICKLIME-001` — **cal viva, 3 kg.** Es óxido de calcio (CaO), no hidróxido. **No es intercambiable con la cal hidratada de la receta.** Apagar cal viva con agua es una reacción fuertemente exotérmica, y hacerlo dentro de una mezcla de sustrato no es el procedimiento de DOC-0127 ni está documentado en esta KB. No sustituir sin una versión nueva de receta aprobada.
- `CON-MIN-CACO3-001` — carbonato de calcio, 4 kg. Es el compuesto cuyo efecto en shiitake sí tiene respaldo medido (Furlan et al. 2026, 1 % rindió más que 0 % y 2 %; ver [`supplementation.md`](../02_substrates/supplementation.md)), pero **no es el que aprobó DEC-033** y cambiarlo altera la formulación. El conflicto entre ambos compuestos está abierto como SH10 en [`unresolved_questions.md`](../09_research/unresolved_questions.md): no hay estudio que compare 1 % de Ca(OH)₂ con 1 % de CaCO₃ midiendo pH antes y después de esterilizar.

Hay entonces dos caminos, y la elección es del propietario: **conseguir 238 g de cal hidratada de grado agrícola** y ejecutar la receta aprobada, o **cambiar a carbonato**, lo que exige una versión nueva de DOC-0127 y una decisión que modifique DEC-033. La disponibilidad local de cal hidratada ya figuraba como pregunta abierta en [`pasteurization.md`](../02_substrates/pasteurization.md).

**Actualización 2027-01-02 — la evidencia se inclina más de lo que decía esta sección, y abre una pregunta de dosis.** Verificado en fuentes primarias: **no existe ningún estudio que ensaye Ca(OH)₂ a ~1 % con respuesta de rendimiento o EB**, así que el compuesto que aprobó DEC-033 es el peor respaldado de los tres candidatos. El carbonato suma ahora una segunda fuente revisada por pares con dosis-respuesta: Royse & Sánchez-Vázquez, *Bioresource Technology* 2003;90(2):225–228, sobre aserrín de roble, con **EB de 62,3 % sin carbonato a 90,6 % con 0,4 %** y el 1 % fuera del rango ensayado. Eso **no resuelve la dosis, la abre**: Furlan 2026 respalda 1 % y Royse 2003 respalda 0,4 %, son dos fuentes de autoridad comparable a dosis distintas, y no se elige por recencia. Si el propietario toma el camino del carbonato, la versión nueva de DOC-0127 tiene que fijar **qué dosis y con qué fuente**. Tercera opción que esta sección no contemplaba: el **yeso (CaSO₄) a 1–3 %** tiene mecanismo establecido —precipita el oxalato soluble tóxico, crecimiento micelial +32 % (Li et al. 2022, *Appl Microbiol Biotechnol* 106(7):2677–2688)—, pero no está en inventario y sería otra formulación.

Sea cual sea el compuesto, el pH de la mezcla se mide: la meta de 5,5–6,0 del manual externo no está demostrada con estos insumos, y un reporte externo calcula 9,8–10,5 para 1 % de Ca(OH)₂ sin haberlo medido (DOC-0130, SH10). **Ninguna publicación accesible reporta el pH de esta mezcla antes ni después del autoclave** (revisión del 2027-01-02), así que la medición propia no tiene sustituto bibliográfico. Advertencia de método que ya no conviene perder: el «óptimo de pH 3,5–4,0» que circula para shiitake se midió en medio sintético y describe el pH al que **el propio micelio lleva** el sustrato por autoacidificación, no un pH al que formular; y el «5,0–6,5» de las guías no tiene origen rastreable.

# 3. Instrumentos que las compuertas exigen y no están en el inventario

Estos no son requisitos nuevos: cada uno ya lo pide un documento vigente. Lo que esta tabla aporta es que ninguno figura en `../metadata/equipment.yaml`.

| Instrumento | Quién lo exige | Para qué | Registrado |
|---|---|---|---|
| Báscula | [DOC-0162 §1](ficha_piloto_shiitake_30_bolsas_v1.md), paso 1; SOP DOC-0128, paso 1 | Pesar 20 kg de pellets y 200 g de spawn por bloque, y registrar masas reales | **No** |
| pH-metro calibrado | DOC-0162 §1 paso 2; compuerta de pH de DOC-0128 C0 | Medir el pH de la mezcla con instrumento calibrado | **No.** Solo hay tiras de papel indicador (`CON-LAB-PH-STRIPS-001`), que no se calibran |
| Sonda o registrador de temperatura de producto apto para vapor a presión | G2 de la matriz; DOC-0162 §2 | Demostrar penetración térmica dentro de la bolsa; la presión del manómetro no la sustituye | **No** |
| Sonda o logger independiente para núcleo de bloque testigo | DOC-0162 §3; revisión de DEC-023 | Observar el calor metabólico con 30 bloques juntos | **No** |
| Termómetro infrarrojo | DOC-0123, sustituto vigente bajo DEC-023 | Comparar superficies en cada visita (no es temperatura de núcleo) | **No** |

Sin báscula no hay registro de masa, y sin masa no hay denominador para la eficiencia biológica ni trazabilidad de la receta: es el instrumento que bloquea antes que ningún otro. Falta también el método de humedad: DOC-0162 §1 admite trabajar con humedades declaradas y prueba del puño cuando no hay horno, pero entonces la masa seca inicial es un supuesto y así debe declararse al calcular la BE.

# 4. Compuertas abiertas

Resumen de estado; los criterios y la evidencia están en cada documento, que es donde se cierran.

| Grupo | Qué falta | Documento |
|---|---|---|
| G1 — Seguridad y manometría del 1941X | El propietario declaró el comisionamiento completo el 2026-12-01; los registros no se han incorporado al repositorio | [Matriz G1–G5](operational_commissioning.md#matriz-de-demostración-go--no-go--1941x-y-shiitake) |
| G2 — Penetración térmica | Ciclo validado para la carga real de bloques de 2,0 kg, con temperatura de producto medida y punto frío investigado. Cada carga lleva su `thermal_cycle_id`; 30 bloques necesitan varias | Matriz; [`sterilization.md`](../02_substrates/sterilization.md) |
| G3 / G4 — Asepsia y spawn | Controles A/B y evaluación de pureza y vigor del spawn | Matriz |
| Seguridad eléctrica de la incubadora | Compuertas 1–6 y 12: termostato de corte, fusible térmico, diferencial, revisión RETIE, resistencia medida de los cables, ficha y polaridad del relé, indicador de alarma | [DOC-0123 §1](piloto_shiitake_incubacion_protocolo.md) |
| Firmware | Compilar con `-s setpoint_c 22.0 -s histeresis_c 0.5` y pasar el protocolo de banco P2–P3; sigue rotulado banco de pruebas | [DOC-0122](lote1_shiitake_especificacion_ambiental.md) |
| Cabida física | Comprobar que los 30 bloques caben sin apilamiento apretado; las cotas de la incubadora discrepan entre DOC-0162 (80 × 60 × 100 cm) y la guía física (90 × 60 × 80 cm) | DOC-0162 §3 |
| DEC-023 | Su criterio de revisión se activa antes de cargar más de cuatro bolsas, y el lote son 30 | [`DECISIONS.md`](../DECISIONS.md) |
| DEC-034 | Sigue en estado «Propuesta» aunque su PR se fusionó el 2026-12-01. Mientras no se confirme, DOC-0162 no es hoja de ejecución autorizada | `DECISIONS.md` |

# 5. Orden sugerido

No es un cronograma ni una autorización: es el orden en que unas cosas desbloquean otras. Cada paso se cierra en su documento.

1. **Pedir el spawn a Fungiilab.** Es el plazo más largo (~3 semanas) y nada de lo demás lo acelera.
2. **Resolver la cal** (§2) y **conseguir los pellets faltantes** (§1). Confirmar de paso, por conteo, el salvado y los pellets registrados.
3. **Conseguir báscula y pH-metro** (§3). Sin ellos no se puede preparar ni registrar la mezcla.
4. **Incorporar los registros del 1941X** y conseguir la sonda de producto para calificar la carga de 2,0 kg (G1, G2).
5. **Cerrar la seguridad eléctrica de la incubadora** y pasar el banco del firmware.
6. **Confirmar DEC-034 y revisar DEC-023**, que son decisiones del propietario, no evidencia.
7. Con todo lo anterior cerrado y registrado, el propietario autoriza la inoculación y Setas OS genera el código de lote.

# Qué no resuelve esta hoja

No mide nada, no reemplaza el conteo físico y no autoriza ninguna acción en el cultivo. Las existencias que cita pueden estar desactualizadas: el conteo manda sobre el registro, y cuando se cuente hay que corregir `../metadata/` y Setas OS con los kg medidos.
