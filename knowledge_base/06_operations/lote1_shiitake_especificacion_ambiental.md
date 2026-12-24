---
title: Especificación Ambiental del Lote 1 de Shiitake — Plantilla Versionada
document_id: DOC-0122
category: operations
load_priority: selective
last_reviewed: 2026-12-24
confidence: low
primary_sources:
  - docs/superpowers/specs/2026-10-13-piloto-shiitake-incubacion-design.md
  - knowledge_base/06_operations/quality_control.md
related_documents:
  - piloto_shiitake_incubacion_protocolo.md
  - quality_control.md
  - ../01_species/lentinula_edodes.md
  - ../CURRENT_OPERATIONS.md
  - ../DECISIONS.md
status: active
---

# Alcance y estado

**Estado: versión 2 aprobada el 2026-12-01 (DEC-033).** La versión 1 queda como historial. Es la especificación versionada que el piloto de incubación exige antes de arrancar (ver `piloto_shiitake_incubacion_protocolo.md`). La cepa es **no identificada** (DEC-019): lo que depende de ella queda como propuesta provisional o como "desconocido", y se caracteriza en el piloto. La versión vigente es la 2, aprobada por Sebastián.

El YAML de `esphome/incubadora_piloto.yaml` mantiene `setpoint_c` e `histeresis_c` como marcador `PENDIENTE_ESPECIFICACION_LOTE` a propósito: sin los valores de la especificación vigente pasados con `-s` no compila (ver «Compilar el firmware con la versión 2»). El objetivo de temperatura se aplica en cada arranque desde el preset `Lote`, de modo que tras un corte de energía manda siempre la especificación vigente y no un valor guardado en la memoria del equipo.

**Propuesta DEC-034 (2026-12-01):** usar [DOC-0162, ficha operativa de 30 bolsas](ficha_piloto_shiitake_30_bolsas_v1.md) como hoja de ejecución, después de aprobar el PR. La versión 2 y sus parámetros permanecen intactos. La simplificación cambia el método de calificación y registro, no la receta ni la banda; un testigo externo de núcleo sustituye el mapa fijo para esta escala. Las referencias históricas a la versión 1 sin aprobar no gobiernan el lote.

# Reglas

- Todo campo obligatorio vacío bloquea el arranque del piloto; no se completa con una estimación silenciosa.
- Un cambio de cualquier valor crea una versión nueva (no se edita la anterior); la versión vigente es la última aprobada por Sebastián.
- La banda de temperatura no se copia de otra cepa como si fuera de esta. Excepción del lote 1 (DEC-019): se propone una banda provisional dentro del rango de diseño del KB, marcada como tal, mientras la cepa no esté identificada.

# Especificación (versión 2 — aprobada 2026-12-01)

Aprobada por Sebastián el 2026-12-01 (DEC-033). Sustituye a la versión 1, que se conserva abajo como historial. Lo que depende de la cepa sigue «desconocido» y se caracteriza en el piloto (DEC-019).

| Campo | Valor | Alimenta |
|---|---|---|
| Cepa (nombre) | No identificada (DEC-019) | — |
| Cepa (código del proveedor) | No disponible | — |
| Proveedor | Fungiilab (micelio nacional de *L. edodes*) | — |
| Lote de spawn | Se registra al recibir (etiqueta o factura). Obligatorio: sin él no se inocula | Trazabilidad |
| Fecha de elaboración del spawn | Se registra al recibir. Obligatoria | Trazabilidad |
| Código de lote | Lo genera Setas OS: `SDP-AAMMDD-SHI-Rnn`; bolsas `-Bnn` (DEC-030) | Trazabilidad |
| Clase térmica | Desconocida: se caracteriza en el piloto | Revisión de la banda |
| ¿Requiere choque frío? | Desconocido: se prueba por grupos en la inducción | Fase posterior de inducción |
| Banda de temperatura de incubación (aire) | **22 °C**, parámetro piloto (ver abajo), dentro del rango de diseño de 20–24 °C | `setpoint_c` = 22.0 |
| Histéresis | **0,5 °C**, parámetro piloto; se valida en las fases 1 y 2 del protocolo | `histeresis_c` = 0.5 |
| Límite de aire | 28,0 °C (sin cambio respecto a v1) | `aire_max_c` |
| Dosis de spawn | **10 % del peso húmedo del sustrato antes de inocular**: 200 g de spawn de grano por bloque (DEC-033). Una sola dosis para todo el lote | Registro del lote |
| Formulación | Receta DOC-0127 v1: pellets de madera dura 80 % + salvado de trigo 20 % (base seca), Ca(OH)₂ 1 % sobre la base seca, 60 % de humedad base húmeda | `quality_control.md`, registro del lote |
| Masa del bloque | 2,0 kg de sustrato antes de inocular (2,2 kg inoculado) | Registro del lote |
| Número de bloques | 30 | Registro del lote |
| Versión | 2 | — |
| Fecha de la versión | 2026-12-01 | — |
| Aprobada por | Sebastián, 2026-12-01 (DEC-033) | — |

## Piloto en Tenjo — banda de incubación

| Campo | Valor |
|---|---|
| Valor | Aire a 22 °C, histéresis de 0,5 °C |
| Fuente o razonamiento | Rango de diseño citado por DEC-033 (20–24 °C); 22 °C como centro. La ficha de especie contiene otras referencias bibliográficas (no consignas de este lote), porque la cepa no está identificada y el núcleo puede subir sobre el aire (ver «Tensión de la banda propuesta») |
| Nivel de evidencia | Tier 2 para el rango; el valor para esta cepa es hipótesis |
| Inicio | 2026-12-01 |
| Revisión | Al cerrar la incubación del lote 1, y como máximo el 2027-03-01 |
| Criterio para promover o retirar | Promover si la colonización es completa y uniforme sin disparos repetidos de la alarma de 28 °C; bajar el objetivo si la alarma salta de forma repetida; revisar la banda si la clase térmica resulta fría o cálida |

## Compilar el firmware con la versión 2

El YAML no guarda valores operativos (lo exige `esphome/test_incubadora_piloto.py`); se pasan al compilar:

```sh
esphome -s setpoint_c 22.0 -s histeresis_c 0.5 compile incubadora_piloto.yaml
```

Esto cierra la parte documental de la compuerta 10 de DOC-0123. La compilación y la grabación se verifican en banco (`esphome/PROTOCOLO_BANCO_INCUBADORA_AIRE.md`, P2–P3); el firmware sigue rotulado banco de pruebas hasta pasar ese protocolo.

## Compuertas que siguen abiertas

- **Ciclo térmico:** validado para la carga real (bloques de 2,0 kg, número por carga del 1941X), con temperatura de producto medida. Para 30 bloques harán falta varias cargas; cada carga lleva su `thermal_cycle_id`.
- **Spawn:** trazable al recibir.
- **pH** medido de la mezcla.
- Registros del 1941X incorporados (`CURRENT_OPERATIONS.md`, actualización 2026-12-01).

# Especificación (versión 1 — borrador sin aprobar, sustituida por la versión 2)

| Campo | Valor | Alimenta |
|---|---|---|
| Cepa (nombre) | No identificada (DEC-019) | — |
| Cepa (código del proveedor) | No disponible | — |
| Proveedor | Fungiilab (micelio nacional de *L. edodes*) | — |
| Lote de spawn | Por registrar al recibir (etiqueta o factura). Obligatorio | Trazabilidad (`YYYY-MM-LE-###`) |
| Fecha de elaboración del spawn | Por registrar al recibir. Obligatoria | Trazabilidad |
| Clase térmica (fría, media o alta) | Desconocida: se caracteriza en el piloto | Elección de la banda |
| ¿Requiere choque frío? (sí o no) | Desconocido: se prueba por grupos en la inducción | Fase posterior de inducción |
| Banda de temperatura de incubación (°C) | Propuesta provisional, sin aprobar: objetivo del aire de 22 °C dentro del rango de diseño de 20–24 °C | Define `setpoint_c` |
| Histéresis (°C) | Propuesta: 0,5 °C (valor técnico, se valida en las fases 1 y 2) | `histeresis_c` (`heat_deadband` y `heat_overrun`) |
| Dosis de inoculación (% del peso húmedo del sustrato) | Propuesta, sin aprobar: 5 % si el spawn es de grano; 7–9 % si es de aserrín. Una sola dosis para todo el lote. Ver `../09_research/shiitake_verificacion_web_2026-10-25.md`. Compra propuesta: 3 bolsas de 2 kg | Registro del lote |
| Formulación (versión de receta) | Pendiente de aprobación | `quality_control.md` |
| Masa del bloque | 2,0 kg (decisión del piloto) | Registro del lote |
| Número de bloques | 30 (decisión del piloto) | Registro del lote |
| Versión | 1 (borrador) | — |
| Fecha de la versión | 2026-10-25 | — |
| Aprobada por | Pendiente (Sebastián) | — |

# Cómo se traduce al firmware

| Campo de la especificación | Sustitución en `esphome/incubadora_piloto.yaml` | Cómo se aplica |
|---|---|---|
| Banda de temperatura de incubación | `setpoint_c` | `esphome -s setpoint_c <°C> -s histeresis_c <°C> compile incubadora_piloto.yaml`, o editar la sustitución |
| Histéresis | `histeresis_c` | Igual que arriba |
| Límite de aire | `aire_max_c` | 28,0 °C, provisional (mismo tope que el KB da al núcleo); se ajusta con la banda aprobada |

**Variante vigente del firmware: por aire (DEC-023, 2026-11-12).** `esphome/incubadora_piloto.yaml` controla y alarma solo sobre la temperatura del aire (SHT45 breakout protegido, nodo `setas-incubacion-01`). No tiene sondas DS18B20: no hay mapa térmico ni núcleo, y publica «Núcleo del bloque: sin sensor» y «Mapa térmico: sin sensor» en lugar de un valor. Sigue rotulado BANCO DE PRUEBAS / NO COMISIONADO: valida con `esphome config` y compila con valores sintéticos de prueba (que no son consignas), pero no está verificado en hardware ni comisionado. Antes de usarlo pasa el protocolo de banco `esphome/PROTOCOLO_BANCO_INCUBADORA_AIRE.md`. Esta sección no cambia la tabla de arriba: `setpoint_c` e `histeresis_c` siguen saliendo de esta especificación, cuya versión 2 está aprobada como parámetro piloto; no libera el hardware ni las cargas.

**Núcleo: sin sensor.** Los límites de seguridad del núcleo (28 °C, de `01_species/lentinula_edodes.md`; y 5 °C sobre el aire, de la spec del piloto §5.3) no dependen de la cepa en este piloto; si la especificación exige otros, es un cambio de diseño y se registra como tal. Mientras rija DEC-023 el firmware no los aplica, porque no mide el núcleo: quedan **aplazados por DEC-023, no eliminados**, y vuelven al firmware cuando se instale al menos una sonda en un bloque indicador. Su sustituto provisional es el aire continuo (SHT45), un Inkbird como testigo de aire con registro manual y el termómetro infrarrojo en cada visita; las lecturas infrarrojas son comparativas (bolsa contra aire, bolsa contra bolsa, visita contra visita), no temperaturas de núcleo. DEC-023 se revisa antes de cargar más de cuatro bolsas o de calificar la incubadora con 30 bloques.

# Tensión de la banda propuesta

El KB documenta que el calor metabólico del micelio puede subir el núcleo del bloque 4–8 °C sobre el aire. La atribución a paper_026 se corrigió el 2026-12-24: esa cifra no está en el artículo, pero Cornell Small Farms respalda 5,6–8,3 °C en bolsas de aserrín suplementado de 5–10 lb ([verificación 2026-12-24](../09_research/verificacion_delta_nucleo_aire_2026-12-24.md)). **Dos tensiones quedan abiertas:** nuestros bloques de 2,0 kg son menores que los de esa fuente, y el `aire_max_c` provisional de 28,0 °C queda por encima del máximo de incubación de 26,7 °C de aire que da Cornell, porque hereda un techo pensado para el núcleo. Ninguna se resuelve sin autorización del propietario ni sin medir el núcleo de un bloque testigo. Con el aire a 22 °C el núcleo podría llegar a 26–30 °C, cerca de la alarma de 28 °C. Con sonda de núcleo y lógica calificada, el sobrecalentamiento exigiría corte y revisión del diseño. No asumir que el firmware por aire lo detecta ni cambiar el objetivo sin revisión versionada. Con DEC-023 esa alarma de núcleo no existe en el firmware y este calentamiento no se detecta entre visitas (riesgo aceptado); una bolsa que marque de forma repetida una superficie infrarroja claramente más caliente que las demás o que el aire reabre DEC-023. Las búsquedas web coinciden en que el micelio crece mejor cerca de 24–27 °C y no encontraron un umbral letal (`../09_research/shiitake_verificacion_web_2026-10-25.md`), de modo que el límite de 28 °C en el núcleo es una decisión de diseño conservadora.
