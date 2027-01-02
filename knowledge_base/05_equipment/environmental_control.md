---
title: Control Ambiental — ESP32 / ESPHome / Home Assistant
document_id: DOC-0026
category: equipment
load_priority: selective
last_reviewed: 2027-01-02
confidence: high
primary_sources:
  - ESPHome documentation
  - Home Assistant documentation
  - Sensirion SHT4x and SCD30 documentation
  - EC Buying MH-Z19C NDIR documentation
  - Analog Devices DS18B20 documentation
  - Shi et al. 2026 (paper_026)
  - Internal design Setas de la Peña
related_documents:
  - martha.md
  - hardware_inventory_august_2026.md
  - ../04_facility/fruiting.md
  - ../04_facility/incubation.md
  - ../09_research/active_research_knowledge.md
  - ../09_research/clima_iluminacion_cloudlab_844_2026-11-26.md
  - ../09_research/incubation_module_engineering_review_2026-08-05.md
  - ../10_ai_workflows/OAP-0001-modular-incubation-validation.md
  - ../00_project/current_state.md
status: active
---

# Executive Summary

El sistema de automatización ambiental de Setas de la Peña usa ESP32 con ESPHome por módulo, con supervisión central en Home Assistant. Cada módulo debe ejecutar localmente sus funciones críticas aunque Home Assistant o la red fallen.

En fructificación, el sistema registra T/HR y CO₂ y acciona humidificación y extracción cuando la especificación del lote lo autoriza. En incubación, controla únicamente calefacción y circulación de aire; la HR es diagnóstica y no autoriza humidificación dentro de cajas con bolsas selladas.

# Core Principles

- ESP32 por módulo = autonomía local. Home Assistant = supervisión, históricos y alarmas.
- Toda la electrónica de potencia, PSU y relés queda fuera de la zona húmeda o dentro de gabinete adecuado.
- Banco de pruebas antes de producción.
- Ningún umbral biológico se hereda de otra especie, cepa o fase.
- Cada automatización declara sensor de control, banda, histéresis, límites, estado ante datos inválidos y comportamiento tras pérdida de energía.
- Las protecciones térmicas físicas funcionan sin ESP32, Wi‑Fi ni software.
- La instalación eléctrica debe revisarse frente al RETIE vigente y usar protección diferencial de alta sensibilidad cuando corresponda por condición húmeda o mojada.
- Referencia arquitectónica: CANON, sección 7 — Automation Philosophy.

# Technical Details

## Arquitectura General

```
[Sensores locales] ──► [ESP32 + ESPHome] ──► [Actuadores locales]
                              │
                              └── Wi‑Fi ──► [Home Assistant / históricos]
```

Home Assistant no debe cerrar el lazo de control térmico primario. Una pérdida de red no debe interrumpir la lectura local ni modificar el estado seguro definido para el módulo.

## Sensores

### SHT3x existente — fructificación y redundancia

- Interfaz I²C; dirección usual 0x44.
- Componente ESPHome: `sht3xd`.
- Verificar pinout antes de conectar.
- Mantener como sensor disponible si ya fue comprado y pasa comparación de banco.
- **Rango recomendado 20–80 % HR.** Su hoja de datos (SHT3x-DIS §1.1, v7.1, diciembre 2025) especifica el mejor desempeño entre 5–60 °C y 20–80 % HR, y declara que la exposición prolongada fuera de ese rango, sobre todo a humedad alta, «may temporarily offset the RH signal (e.g. +3%RH after 60h kept at >80%RH)». El desplazamiento es **reversible**: el sensor vuelve a calibración por sí solo al regresar al rango recomendado. Fructificación opera a 85–95 % HR, es decir permanentemente fuera.
- **Su calentador no sirve para mitigar ese efecto.** §4.10 de la misma hoja: «an internal heater, which is meant for plausibility checking only», con un aumento de temperatura «in the range of a few degrees centigrade» y 3,6–33 mW (Tabla 3). No hay vía documentada de operación libre de creep con este sensor. Ver [DEC-039](../DECISIONS.md) (aprobada el 2027-01-01): primario por debajo de 80 % HR y **testigo de creep sin calentar** en fructificación. Sin ejecutar mientras los SHT45 no pasen banco.

### SHT45 / familia SHT4x — referencia para fructificación e incubación

- **Sonda Klanata SHT45 (Inox IP67):** Sonda con cuerpo cilíndrico de acero inoxidable microporoso y cable apantallado de 1,0 m. Sensor de referencia dentro de la carpa de fructificación CLOUDLAB 844. Interfaz I²C (0x44).
- **Sensirion SHT45 Breakouts (I²C):** Para monitoreo de aire en el módulo de incubación y banco de pruebas.
- Precisión de fábrica: ±1,0% RH y ±0,1 °C.
- Componente ESPHome: `sht4x`.
- **Mismo creep, pero con mitigación documentada.** La hoja del SHT4x (§2.3, v7.3, junio 2026) declara el mismo rango recomendado (20–80 % HR) y la misma cifra (+3 % HR tras 60 h a >80 % HR) que el SHT3x: es física del polímero, no ventaja de familia. La diferencia está en §4.9, que lista como uso del calentador «Creep-free operation in high humid environments. Periodic heating pulses allow for creep-free high-humidity measurements for extended times», con potencias de 20/110/200 mW, duración de 0,1 o 1 s y **ciclo de trabajo máximo de 10 %**. La nota de aplicación *Creep Mitigation SHT4x* (§3, v1, abril 2022) mide la receta continua: **200 mW / 1 s cada minuto más 1 min de equilibración**, con lo que el creep «can be almost completely compensated for» a 90 % HR.
- **Tres condiciones que la propia hoja impone y hay que respetar al comisionar:** (1) durante el pulso «sensor specifications are not valid» y el canal de temperatura queda desplazado por estrés térmico-mecánico, así que **el lazo de calor no debe leer la T de un SHT45 calefaccionado**; (2) el calentador toma hasta ~75 mA en el ajuste alto y una fuente débil puede provocar un reset del sensor; (3) la equilibración de 1 min se midió a 25 °C y la nota advierte que «would probably increase at temperatures below 25 °C» — a los 16–17 °C de fructificación hay que **medirla**, no copiarla.
- Usar versión con membrana PTFE integrada o cuerpo inox poroso; una placa electrónica desnuda expuesta no es admisible en zona húmeda.
- El calentador interno del sensor se usa solo para los dos usos que la hoja de datos documenta: ciclos de secado/desorción tras condensación y **mitigación periódica de creep** en HR sostenida alta (ver arriba). Nunca como calefacción del recinto.
- La HR dentro de las cajas de incubación con bolsas selladas es diagnóstica; no activa actuadores.

### DS18B20 — mapa térmico y telemetría de núcleo (Shi et al. 2026 — paper_026; ARK-012)

- Componente ESPHome: `dallas_temp` sobre bus `one_wire`.
- Resistencia pull-up de 4,7 kΩ entre 3,3 V y pin de datos.
- Usar dirección hexadecimal fija de cada sonda en el YAML (no indexación por orden de escaneo).
- **Mapa térmico:** Tres sondas para monitorear gradiente vertical (base, centro, superior).
- **Sonda de núcleo:** Una sonda inox de 100 mm insertada en el centro geométrico de un bloque representativo (lote indicador). Monitorea el calor metabólico acumulado; el firmware debe aplicar un filtro de media móvil ponderada (`exponential_moving_average` con $\alpha \approx 0,1$) para alertar si $T_{núcleo} > 28\ ^\circ\text{C}$ o si $\Delta T (núcleo - aire) > 5\ ^\circ\text{C}$.

### Sensores de CO₂ NDIR — Sensirion SCD30 y EC Buying MH-Z19C

#### Sensirion SCD30
- Interfaz I²C; dirección 0x61.
- Componente ESPHome: `scd30`.
- Estrategia de altitud: `altitude_compensation: 2600m` (o corrección barométrica en tiempo real; nunca ambas sumadas).
- **El SCD30 compensa la altitud en el propio sensor: no lleva multiplicador externo.** Son dos comandos mutuamente excluyentes, y el manual lo dice en ambas direcciones: la presión ambiente (I²C `0x0010`, uint16 en mBar, rango admisible **0 y [700…1400]**) «will overwrite previous settings of altitude compensation» (§1.4.1), y a la inversa, «Setting altitude is disregarded when an ambient pressure is given to the sensor» (§1.4.8, I²C `0x5102`, uint16 en metros). Tenjo a ~737 mBar cabe en el rango de presión con poco margen. La altitud **se guarda en memoria no volátil** y se conserva tras un corte de energía; el manual no afirma lo mismo de la presión ([SCD30 Interface Description §§1.4.1 y 1.4.8](https://sensirion.com/media/documents/D7CEEF4A/6165372F/Sensirion_CO2_Sensors_SCD30_Interface_Description.pdf)).
- **Estado verificado el 2027-01-02: `cloudlab_esp32.yaml` ya lo hace bien.** Usa `altitude_compensation: 2600m`, no combina presión con altitud, y declara `setas_co2_pressure_compensated: "true"` para que el puente de la app **no vuelva a corregir**. No aplicarle el factor 1,369 del MH-Z19C: sería una doble corrección de ~37 %. Este punto existe para que nadie «arregle» un firmware que está correcto.
- **Exactitud declarada:** ±(30 ppm + 3 % del valor medido) entre 400 y 10.000 ppm. La hoja de datos **no especifica exactitud condicionada a presión compensada**, así que el error residual tras compensar a 74 kPa no está acotado por el fabricante y no se localizó ningún estudio independiente del SCD30 a presión reducida.
- Desactivar la autocalibración del SCD30 con `automatic_self_calibration: false`, según [documentación ESPHome del componente](https://esphome.io/components/sensor/scd30/). La opción `automatic_baseline_calibration` del apartado siguiente corresponde al MH-Z19C, no al SCD30. `cloudlab_esp32.yaml` ya aplica la configuración del SCD30; el montaje mínimo de incubación (DEC-034, propuesta) prescinde de ese sensor.
- **Consecuencia de desactivar el ASC, registrada el 2027-01-02.** Desactivarlo es correcto —la cámara nunca ve aire de referencia a ~400 ppm sostenido—, pero **deja al sensor sin la deriva que su hoja de datos especifica**. La cifra de «Accuracy drift over lifetime ± 50 ppm» está condicionada a «ASC field-calibration algorithm activated and SCD30 in environment allowing for ASC, **or FRC field-calibration algorithm applied**» ([Datasheet SCD30, Tabla 1](https://sensirion.com/media/documents/4EAF6AF8/61652C3C/Sensirion_CO2_Sensors_SCD30_Datasheet.pdf)). Con ASC apagado y sin FRC, **no hay especificación de deriva vigente para estas unidades**: la exactitud base es ±(30 ppm + 3 % del valor medido) y lo que se degrade con el tiempo queda sin acotar.
- **FRC es la vía que la propia nota de calibración señala para este caso:** «If conditions at the end user do not fulfill the requirements necessary for ASC, FRC provides means to mitigate deviations». Requisitos citables: referencia en el rango **400–2000 ppm**, el sensor debe haber operado **2 minutos en modo continuo** con su período de medición antes de aplicar FRC, el efecto es inmediato y puede repetirse a intervalos arbitrarios ([SCD30 Field Calibration, pp. 1–2](https://sensirion.com/media/documents/33C09C07/620638B8/Sensirion_SCD30_Field_Calibration.pdf)). **Sin decidir:** de dónde sale esa referencia en Tenjo. Sacar el sensor al exterior y suponer 400 ppm exactos no es una referencia trazable, y la auditoría del 2026-11-04 ya lo advirtió. Queda como pregunta abierta, no como procedimiento.

#### EC Buying MH-Z19C
- Interfaz UART serial (pines hardware UART2: GPIO16 RX, GPIO17 TX).
- Componente ESPHome: `mhz19`.
- **Regla crítica CANON §7:** Desactivar la calibración automática de línea base. En el componente `mhz19` el parámetro es **`automatic_baseline_calibration: false`**; `automatic_self_calibration` es el del SCD30 y no aplica aquí (corregido el 2027-01-02: este punto nombraba el parámetro del otro sensor, contradiciendo la advertencia del apartado anterior). El ciclo de cultivo fúngico nunca expone el sensor a 400 ppm exterior sostenido; el ABC activo corrompe la escala, y el propio manual de Winsen recomienda desactivarlo en aplicaciones agrícolas.
- **Factor de altitud para Tenjo — NO VERIFICADO para esta unidad, no es una prescripción.** A 2.600 m (~74–75 kPa frente a 101,3 kPa al nivel del mar) hay menos moléculas por unidad de volumen, y el efecto sobre un sensor NDIR es real. Lo que no está acreditado es el número:
  $$f_{altitud} = \frac{1013,25\ \text{hPa}}{740\ \text{hPa}} \approx 1,369$$
  Es **exactamente la razón de presiones**, es decir solo el término de recuento de moléculas, una corrección de orden cero. Tres límites que hay que declarar junto al factor:
  1. **El manual de Winsen no lo respalda.** La auditoría de fuentes del 2026-11-04 (`../09_research/microclima_operacion_remota_2026-11-04/informe.md` §3.1) leyó el manual oficial v1.2 y dictaminó que «no documenta comando de presión ni coeficiente universal 1,369», dejando el factor **«no verificado para esa unidad»** y pidiendo expresamente «no modificarla en producción ni tratarla como referencia certificada». Ese dictamen es el que gobierna; la redacción imperativa anterior de este punto lo contradecía y queda corregida el 2027-01-02.
  2. **La dependencia no es lineal.** La absorción NDIR depende de la presión en segundo orden y además según la concentración, porque cambia la sección eficaz de absorción. Con los coeficientes publicados por un estudio revisado por pares, el factor a 74 kPa saldría en torno a 1,5, es decir alrededor de un 10 % por encima de 1,369 (`../09_research/` — investigación del 2026-12-31, `research_notes/.../ambiente_fae_altitud.md` §1).
  3. **Cae dentro del propio ruido del sensor.** Con exactitud declarada de ±(50 ppm + 5 %), la diferencia entre el orden cero y el modelo completo no es distinguible por esta unidad. Por eso 1,369 es admisible como aproximación **declarada**, y no lo es como valor certificado.
- **Qué hacer mientras tanto:** conservar la salida cruda del sensor y cualquier transformación **por separado y rotulada**, nunca fundidas en una sola serie. Comparar el MH-Z19C contra los SCD30 y una referencia trazable a la misma presión y en varios niveles estables. Dos sensores concordantes pueden compartir sesgo.
- Trayecto de muestreo protegido de condensación directa mediante tubo desecante o cámara de mezcla.

### Inkbird IBS-TH2 Plus — redundancia
- Lectura Bluetooth independiente en campo. Comparación periódica contra SHT45 e informe de deriva.

## Actuadores de Fructificación

Para CLOUDLAB 844, DEC-025 (aprobada el 2026-12-01) conecta el H4 y el humidificador T7 a un Controller 69 Pro por UIS, con medición independiente en ESP32. El controlador no gobierna equipos con bloques dentro hasta cumplir el registro de actuaciones (M1), el respaldo manual de abajo (M2) y las pruebas de banco 1–6 de DEC-025. Las descripciones siguientes de señal y relé quedan como alternativas de diseño.

### Respaldo manual del Controller 69 Pro (DEC-025, M2)

Borrador para el cuidador; **pendiente de prueba en banco** (prueba 6 de DEC-025). Se usa si falla el controlador, la app o el WiFi, o si el ESP32 muestra CO₂ o HR fuera de banda sin respuesta del controlador.

1. Anotar fecha, hora y síntoma en el registro del lote.
2. Desconectar el cable UIS del H4 en el controlador. El H4 queda en su control propio; según su manual conserva el último nivel.
3. Fijar en el control del H4 el nivel de referencia de la ficha del lote.
4. Desconectar el cable UIS del T7. Comprobar que la pantalla y el tacto vuelven a responder y fijar el ajuste de referencia de la ficha del lote. *(La recuperación de los ajustes de a bordo se verifica en la prueba 6.)*
5. Confirmar en la pantalla del ESP32 (Setas OS → Hoy) que CO₂ y HR vuelven a la banda en los minutos siguientes.
6. Avisar al propietario. No reconectar el controlador hasta que el propietario lo indique.

Criterio de aceptación de la prueba: cada equipo queda en el estado de referencia en menos de 10 minutos, ejecutado por el cuidador sin ayuda remota.


### AC Infinity CloudForge T7 — humidificación
- Control por relé o señal digital ON/OFF cuando el lote tenga banda y ciclo aprobados.
- Capacidad de 15 L con manguera de distribución flexible hacia la parte superior de la carpa.
- No usar la lectura del sensor integrado del H05 para lazo cerrado.

### AC Infinity Cloudline H4 IP65 — extracción / FAE
- Control ON/OFF o PWM. Caudal calibrado considerando contrapresión de ducto y menor densidad de aire en altitud.
- Sincronizado con lectura compensada de CO₂ y control de humedad.

### Iluminación LED de fructificación — propuesta 2026-11-27

Ver [diseño y BOM de DOC-0150](../09_research/clima_iluminacion_cloudlab_844_2026-11-26.md#actualización-de-diseño-lumínico--2026-11-27). Se propone PWM DC local con ESP32/ESPHome y etapa MOSFET compatible con 3,3 V, dimensionada y protegida; dimmer BTF C01W como alternativa. UIS Control Plug opcional exclusivamente para horario ON/OFF, sin regulación de intensidad. Fuente candidata de 24 V con capacidad ≥1,25 veces la carga instalada, sujeta a clasificación eléctrica del sitio y eventual límite de 12 V. Electrónica fuera de la zona húmeda; validar montaje, recuperación tras corte, control sin red y ausencia de horarios contradictorios. No implementado ni comisionado; no cambia DEC-025 ni las consignas pendientes del lote.

## Actuadores de Incubación

### Malla Radiante QuietWarmth (90W, 120V) / PTC en Plenum
- Elemento de calentamiento de baja densidad de potencia superficial para evitar puntos calientes.
- Conectado a través de relé con aislamiento galvánico (módulo Hosyond).
- Interbloqueo obligatorio: termostato bimetálico de corte físico a 35 °C y fusible térmico independiente del microcontrolador.

### Ventilador de circulación

- Debe operar antes o simultáneamente con el PTC.
- Incluir señal de funcionamiento cuando sea posible: tacómetro, presostato o sensor de corriente.
- Un ventilador detenido debe bloquear la calefacción.
- La circulación interna no sustituye la ventilación necesaria para retirar calor y CO₂.

## ESPHome — Fructificación, Base de Instrumentación

```yaml
# setas_martha_01.yaml — ESP32 carpa 1

esphome:
  name: setas-martha-01
  friendly_name: Martha 01

esp32:
  board: esp32dev

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password

api:
  encryption:
    key: !secret api_key

ota:
  password: !secret ota_password

i2c:
  sda: GPIO21
  scl: GPIO22
  scan: true

sensor:
  - platform: sht3xd
    temperature:
      name: "Martha01 Temperatura"
    humidity:
      name: "Martha01 Humedad"
    address: 0x44
    update_interval: 30s

  - platform: scd30
    co2:
      name: "Martha01 CO2"
    temperature:
      name: "Martha01 CO2 Temp"
    humidity:
      name: "Martha01 CO2 HR"
    altitude_compensation: 2600
    update_interval: 30s

switch:
  - platform: gpio
    name: "Martha01 Humidificador"
    pin: GPIO26
    id: relay_humidificador
    restore_mode: ALWAYS_OFF

  - platform: gpio
    name: "Martha01 Extractor"
    pin: GPIO27
    id: relay_extractor
    restore_mode: ALWAYS_OFF

# Si se implementa compensación por presión ambiente en SCD30,
# retirar `altitude_compensation` y documentar la fuente de presión.
# No añadir ciclos de FAE o HR hasta aprobar la especificación del lote.
```

## ESPHome — Prototipo de Incubación

Esta plantilla deja la calefacción apagada en cada arranque. La banda térmica se configura únicamente después de aprobar la especificación de cepa/lote y verificar las protecciones físicas.

```yaml
# setas_incubacion_prototipo_01.yaml

esphome:
  name: setas-incubacion-prototipo-01
  friendly_name: Incubacion Prototipo 01

esp32:
  board: esp32dev

wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password

api:
  encryption:
    key: !secret api_key

ota:
  password: !secret ota_password

i2c:
  sda: GPIO21
  scl: GPIO22
  scan: true

one_wire:
  - platform: gpio
    pin: GPIO4
    id: bus_incubacion

sensor:
  - platform: sht4x
    temperature:
      name: "Incubacion Aire Temperatura"
      id: t_aire_incubacion
    humidity:
      name: "Incubacion Aire HR"
    address: 0x44
    precision: High
    heater_max_duty: 0.0
    update_interval: 30s

  # Después de leer las direcciones en el log, crear tres entradas
  # `dallas_temp` con `one_wire_id: bus_incubacion` y dirección fija:
  # - base
  # - centro
  # - parte superior/carga
  # Registrar el offset medido de cada sonda; no inventar direcciones.

switch:
  - platform: gpio
    name: "Incubacion Calefactor"
    id: relay_calefactor
    pin: GPIO26
    restore_mode: ALWAYS_OFF

  - platform: gpio
    name: "Incubacion Ventilador"
    id: relay_ventilador
    pin: GPIO27
    restore_mode: ALWAYS_OFF

climate:
  - platform: thermostat
    name: "Incubacion Control Termico"
    id: control_termico_incubacion
    sensor: t_aire_incubacion
    min_heating_off_time: 300s
    min_heating_run_time: 60s
    min_idle_time: 30s
    startup_delay: true
    heat_action:
      - switch.turn_on: relay_ventilador
      - delay: 5s
      - switch.turn_on: relay_calefactor
    idle_action:
      - switch.turn_off: relay_calefactor
      - delay: 30s
      - switch.turn_off: relay_ventilador
    default_preset: Arranque seguro
    on_boot_restore_from: default_preset
    preset:
      - name: Arranque seguro
        default_target_temperature_low: !secret incubation_qualification_target_c
        mode: OFF
```

El archivo no incluye direcciones ficticias de DS18B20. Deben capturarse del log del equipo físico y fijarse antes del ensayo. `incubation_qualification_target_c` queda en `secrets.yaml` y no constituye un setpoint biológico aprobado.

## Interbloqueos y Estado Seguro

| Condición | Respuesta requerida |
|---|---|
| Arranque o retorno de energía | Calefactor OFF; control térmico en modo OFF |
| Sensor principal inválido o desconectado | Calefactor OFF y alarma |
| Ventilador detenido | Calefactor OFF por interbloqueo independiente cuando sea posible |
| Sobretemperatura de aire o placa | Corte por termostato físico; ESPHome solo registra/alarma |
| Wi‑Fi o Home Assistant ausente | Control local continúa con último modo explícitamente autorizado |
| Relé de control pegado | Termostato físico/fusible térmico limita el evento |
| Reinicio repetitivo del ESP32 | Calefactor permanece OFF por `restore_mode` y preset de arranque |
| Condensación en sensor o gabinete | Calefacción inhibida hasta inspección y secado |

## Automatización Home Assistant

En preproducción, Home Assistant registra sensores, muestra alarmas y permite pruebas manuales. No desplegar automatizaciones con umbrales heredados. Cada configuración aprobada debe declarar:

- especie, cepa, lote y fase;
- banda, histéresis y fuente de aprobación;
- sensor de control y sensores de verificación;
- condición de datos inválidos;
- límites físicos y de software;
- estrategia de compensación del SCD30;
- offsets y direcciones de sensores;
- versión, fecha y responsable;
- respuesta a pérdida de red y energía.

## Protección Física

| Componente | Requisito | Ubicación |
|---|---|---|
| Gabinete de electrónica | Grado adecuado al polvo/humedad real; prensaestopas y alivio de tensión | Fuera del módulo |
| ESP32, PSU y relés | Separados de condensación y del flujo caliente | Gabinete externo |
| Protección de circuito | Interruptor/protección dimensionada y RCD/GFCI cuando aplique conforme al RETIE | Tablero o alimentación del módulo |
| SHT45/SHT4x | Membrana PTFE o capuchón permeable; sin contacto directo con agua | Aire del módulo |
| DS18B20 | Sonda identificada y fijada sin crear punto de compresión en bolsa | Base/centro/tope |
| SCD30 | Protegido; muestreo que no atrape condensación | Temporal durante calificación |
| PTC y fusible térmico | Plenum adecuado, accesible para inspección y separado de materiales combustibles | Externo |

## Plan de Validación

```
1. Armar ESP32 + sensores sin actuadores energizados.
2. Verificar I²C y registrar direcciones 1-Wire.
3. Comparar SHT45 y DS18B20 durante 48–72 h en un mismo punto; registrar offsets.
4. Verificar membrana/capuchón del SHT45 y procedimiento posterior a condensación/HR extrema.
5. Seleccionar y documentar una sola estrategia de compensación del SCD30.
6. Probar desconexión de SHT45 y cada DS18B20.
7. Probar relés con carga segura y verificar `restore_mode: ALWAYS_OFF`.
8. Probar corte/retorno de energía: calefactor debe permanecer OFF.
9. Integrar ventilador y confirmar interbloqueo antes del PTC.
10. Ejecutar 72 h vacío y 72 h con masa simulada.
11. Verificar protección diferencial y revisión eléctrica aplicable.
12. Solo después: ciclo biológico piloto con mapa térmico y CO₂.
```

# Best Practices

- Nunca instalar código no probado en producción activa.
- Mantener configuraciones y `secrets.yaml` fuera de exposición pública.
- Etiquetar GPIO, relés, fusibles, sensores y dirección física.
- Registrar versión de firmware, offsets, compensaciones y fecha de cambio.
- No usar el calentador interno del SHT4x como control de condensación del módulo.
- Retener una configuración de referencia y repetir comparación después de reemplazar sensor, cable o firmware.

# Common Failure Modes

| Problema | Causa | Acción |
|---|---|---|
| SHT4x no aparece | Pinout, alimentación o bus I²C | Verificar cableado y escáner I²C |
| DS18B20 inestable | Falta de pull-up, cable largo o dirección no fijada | Instalar 4,7 kΩ y usar dirección física |
| Gradiente aparente pequeño | Offsets entre DS18B20 no medidos | Repetir comparación conjunta y corregir interpretación |
| Lectura HR alta tras condensación | Sensor mojado o creep por HR extrema | Retirar causa; aplicar recuperación documentada y comparar antes de reutilizar |
| SCD30 incoherente | Compensación duplicada o muestreo con condensación | Mantener una sola compensación y revisar trayecto de muestra |
| Relé activo al reinicio | Lógica invertida o `restore_mode` ausente | Corregir lógica y repetir prueba de corte |
| PTC energizado sin flujo | Interbloqueo inexistente | Desenergizar; no operar hasta instalar protección |
| ESP32 desconectado de HA | Wi‑Fi inestable | Mantener control local; corregir cobertura sin cambiar seguridad |

# Open Questions

- ¿Qué módulo físico SHT45 con membrana o capuchón protegido y disponible localmente pasa el banco de pruebas?
- ¿Qué método de confirmación de flujo se usará para el ventilador del PTC?
- ¿Qué potencia de PTC resulta de los ensayos vacío, carga simulada y carga biológica?
- ¿Qué límites físicos de temperatura se fijarán después de medir materiales y cepa?
- ¿Se mantendrá altitud fija o se integrará presión ambiente para el SCD30?

# References

- Shi, M., Sun, X., Ma, X., Li, X., Cao, J., Qi, W. y Wang, H. (2026). Physics-guided machine learning for predicting the internal temperature of mushroom bags. *Agriculture*, 16(13), 1454. https://doi.org/10.3390/agriculture16131454 [paper_026]. Corregida el 2026-11-19 (DEC-026, corrección verificable): la cita anterior a *Computers and Electronics in Agriculture* 218, 108722 corresponde a otro artículo (Crossref).
- ESPHome Documentation: `sht4x`, `sht3xd`, `mhz19`, `one_wire`, `dallas_temp`, `scd30`, `thermostat` and GPIO switch components.
- Sensirion. SHT4x datasheet, revision 04/2025; SHT45 product specification; SCD30 documentation.
- Winsen Electronics / EC Buying. MH-Z19C NDIR CO2 module user's manual (v1.6).
- Analog Devices. DS18B20 product documentation.
- Home Assistant Documentation.
- AC Infinity CloudForge T7 and Cloudline H4 manuals.
- RETIE vigente, Resolución 40284 del 23 de junio de 2026.
- `../09_research/incubation_module_engineering_review_2026-08-05.md` — límites y justificación de ingeniería.

## Cálculo de Renovaciones de Aire con Operación Cíclica

Para ventilación intermitente en carpa o cámara:

$$\text{ACH}_{\text{estimado}} = \frac{Q_{\text{efectivo medido}} \times \text{duty\_cycle} \times 60}{V_{\text{cámara}}}$$

Fórmula operacional directa:
`ACH estimado = Q efectivo medido * duty_cycle * 60 / volumen`

donde:
- $\text{duty\_cycle} = \frac{t_{\text{ON}}}{t_{\text{ON}} + t_{\text{OFF}}}$.
- El caudal efectivo requerido oscila entre 8,5 CFM y 13,6 CFM según especie, biomasa activa y densidad de carga, verificado siempre mediante lectura de CO₂ compensada barométricamente.
