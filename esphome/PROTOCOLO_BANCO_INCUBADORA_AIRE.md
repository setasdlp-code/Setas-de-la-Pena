# Protocolo de banco SIN CARGA — incubadora piloto, variante por aire (DEC-023)

> Extracción gobernada por SCD30 solicitada por el propietario: extensión de banco pendiente de selección de extractor/interfaz, firmware, validación térmica y aprobación de umbrales. El montaje mínimo histórico no incluye extracción automática; no confundirlo con el objetivo actualizado. Ver guía de armado en esphome/GUIA_ARMADO_INCUBADORA_PRINCIPIANTES.md. Mantener recirculación continua independiente y entrada de reposición protegida.


**Estado:** borrador para ejecutar en banco. **Firmware:** `esphome/incubadora_piloto.yaml`, rotulado BANCO DE PRUEBAS / NO COMISIONADO. Ningún ensayo de este documento se ha ejecutado todavía: los ESP32 no tienen firmware grabado.

**Fuentes:** `knowledge_base/DECISIONS.md` (DEC-001, DEC-023), `knowledge_base/06_operations/piloto_shiitake_incubacion_protocolo.md` (DOC-0123, ensayos de fallo §3), `knowledge_base/05_equipment/environmental_control.md` (interbloqueos y plan de validación), `knowledge_base/05_equipment/asignacion_sensores_tres_modulos_2026-11-11.md` (secuencia de implementación, paso 1).

**Revisión propuesta (DEC-034, DOC-0162):** ejecutar una sola sesión de banco; agrupar B1/B2/B12 (arranque y contacto), B3/B4 (pérdida de lectura), B5/B6 (ventilador), B7 (sobretemperatura), B8/B9/B10 (recuperación y permiso), B11 (estado publicado). Registrar un resultado por grupo, repetir los escenarios fallidos; no omitir desconexión, ventilador, sobretemperatura, pérdida de red, retorno de energía, bloqueo de mando directo y retirada de habilitación. Para B12 se admiten observación del contacto y vídeo con instrumento adecuado; la cantidad de repeticiones se justifica por evidencia de estado seguro, no una cuota automática. Si no se puede excluir cierre transitorio, no energizar potencia. Revisión competente de protecciones físicas obligatoria. Sin SCD30 para el montaje mínimo.

Este protocolo no fija consignas, bandas ni umbrales de cultivo. Solo comprueba que el firmware y el módulo de relés se comportan como dice el YAML. Lo que mida aquí no aprueba el uso con bolsas.

## 0. Reglas del banco

- **Sin carga de red.** Los contactos del relé no se conectan al calefactor ni a 120 V. El estado del contacto se mide con un multímetro en continuidad entre COM y NO, o con una lámpara de prueba de baja tensión.
- **Protecciones físicas obligatorias, fuera del firmware.** El termostato de corte, el fusible térmico en serie con el calefactor y la protección diferencial no dependen del ESP32 y siguen siendo obligatorios (DEC-023, «Lo que esta decisión no cambia»; DOC-0123, compuertas 1 a 4). Este banco no las sustituye ni las prueba. Ninguna prueba con tensión de red empieza antes de instalarlas y de la revisión eléctrica previa.
- **El infrarrojo no sustituye ninguna protección.** Mide superficies de forma comparativa, en cada visita (sección 4).
- **No hay núcleo.** Home Assistant debe mostrar «Núcleo del bloque: sin sensor» y «Mapa térmico: sin sensor». Si alguna pantalla muestra un número de núcleo o de sustrato, es un defecto.
- **Compilar exige especificación de lote.** Con `setpoint_c` e `histeresis_c` como marcadores, el archivo no compila, y eso es intencional. Los valores sintéticos de `test_incubadora_piloto.py` solo validan estructura y sintaxis; no son consignas. DOC-0122 v2 / DEC-033 aprueba 22 °C y 0,5 °C como parámetros de este piloto. No son valores por defecto del YAML ni liberan la carga. La validación de configuración puede compilarse sin grabar el dispositivo: `esphome -s setpoint_c 22.0 -s histeresis_c 0.5 compile incubadora_piloto.yaml`.
- Se anota cada ensayo en la hoja de la sección 5 con fecha, resultado, versión del YAML (commit) y quién lo ejecutó. Si un ensayo no deja el relé abierto, el banco se detiene y se trata como defecto de diseño.

## 1. Material

- ESP32-WROOM-32 (`esp32dev`), con alimentación USB.
- Klanata FS304 SHT45 encapsulada, candidata primaria: I²C GPIO21/22 a 3,3 V, dirección esperada 0x44, 50 kHz inicial. Identificar conductores mediante ficha del vendedor; no inferir colores. Comprobar pull-ups y estabilidad con cable de 1,5 m. SHT45 breakout como comparación por separado o bus independiente verificado.
- Módulo de relés optoacoplado de 5 V con jumper de disparo alto/bajo (4 canales), o Hosyond de 2 canales. IN1 va a GPIO26. El jumper queda en disparo ALTO.
- Ventilador con tacómetro en GPIO25 (pull-up interno; 2 pulsos por vuelta, a confirmar con la ficha del ventilador).
- LED o zumbador de alarma en GPIO27, con su resistencia.
- SCD30 retirado del firmware mínimo; no conectarlo para este ensayo.
- Multímetro, Inkbird IBS-TH2 Plus como testigo y termómetro infrarrojo.

## 2. Comprobaciones previas

| # | Comprobación | Resultado esperado |
|---|---|---|
| P1 | Los pines GPIO26, 25, 27, 21 y 22 coinciden con el cableado real | Coinciden. Ninguno es de arranque según ESPHome (0, 2, 5, 12, 15). Ver el pendiente P-GPIO de la sección 6 |
| P2 | Compilar con los valores de banco decididos por Sebastián: `esphome -s setpoint_c <banco> -s histeresis_c <banco> compile incubadora_piloto.yaml` | Compila. Sin los `-s`, falla en `PENDIENTE_ESPECIFICACION_LOTE` |
| P3 | Grabar por USB y abrir el log serie | El log muestra el SHT45 en 0x44, sin errores de I²C |
| P4 | Comparar el SHT45 y el Inkbird en el mismo aire | Se registra desviación en equilibrio y retardo durante cambios térmicos; comparar con breakout por separado. No se corrige el firmware sin evidencia. Registrar errores I²C durante al menos 60 min como ensayo exploratorio |

## 3. Ensayos sin carga

El resultado esperado de cada alarma es el mismo que en DOC-0123 §3. El relé queda abierto (COM–NO sin continuidad) y el termostato en `OFF`. Pasada la estabilización de arranque, el indicador local se enciende y «Calefacción habilitada» se apaga. El operador debe volver a encenderla.

| # | Ensayo | Cómo se provoca | Resultado esperado |
|---|---|---|---|
| B1 | **Polaridad real del módulo** | Jumper en ALTO. Con el ESP32 en marcha y el termostato en OFF, medir la tensión en IN1 y la continuidad COM–NO. Después, habilitar la calefacción con el aire bajo el objetivo de banco | Con GPIO26 en LOW, el relé está abierto y su LED apagado. Con GPIO26 en HIGH (3,3 V), cierra de forma fiable. Si no cierra o vibra con 3,3 V, el módulo no sirve tal cual. Se anota y no se cambia `relay_active_low` sin repetir B1 y B2 |
| B2 | **Estado con entrada flotante** | (a) ESP32 sin alimentar y módulo alimentado. (b) EN mantenido a masa (ESP32 en reset). (c) Durante la grabación por USB. (d) IN1 desconectado del ESP32 | En los cuatro casos el relé sigue abierto. Si cierra o vibra en alguno, hace falta un pull-down externo en IN1 (valor a definir en banco) y se repite B2 |
| B3 | **Sensor de aire desconectado** | Desconectar el SHT45 con la calefacción habilitada | Objetivo ≤40 s desde última lectura válida (timeout 30 s, evaluación 5 s, margen de ejecución), `ALARMA sensor inválido`, relé abierto, termostato OFF, indicador encendido y habilitación apagada |
| B4 | Sensor sin actualizaciones | Si es posible, simular ausencia de publicaciones en banco de baja tensión | El `timeout` publica NaN y el resultado es el mismo que en B3; no demuestra detección de un valor erróneo repetido |
| B5 | **Ventilador detenido** | Detener el ventilador con la calefacción habilitada | Con el tacómetro bajo `fan_min_rpm` (500, a validar), `ALARMA ventilador detenido` y relé abierto en ≤ 15 s (lectura cada 10 s más el interval de 5 s) |
| B6 | Arranque lento del ventilador | Reiniciar el ESP32 con el ventilador parado y arrancarlo antes de 20 s | No hay alarma durante `fan_arranque_gracia_s` (20 s). El termostato arranca en OFF |
| B7 | Aire sobre el límite | En banco de baja tensión, elevar el SHT45 por encima de `aire_max_c` sin mojarlo | `ALARMA aire sobre el límite` y contacto abierto. Registrar `t_evento`, `t_lectura_publicada`, `t_alarma` y `t_contacto_abierto`. DEC-034 propone como criterios de banco ≤15 s desde el cruce físico y ≤5 s más ejecución desde la lectura que lo detecta; ambos siguen pendientes de medición. El corte físico independiente no se sustituye. |
| B8 | **Corte y retorno de energía** | (a) Con la calefacción habilitada y sin alarmas, quitar y devolver la alimentación del ESP32. (b) Repetir con el SHT45 desconectado | (a) El relé y el termostato arrancan en OFF. Tras `arranque_estabilizacion_s` (90 s), el control se reanuda solo (spec §7). (b) El relé sigue abierto y, pasados los 90 s, la habilitación se apaga |
| B9 | **Pérdida de WiFi** | Apagar el router durante más de 15 min con la calefacción habilitada | El ESP32 no se reinicia (`reboot_timeout: 0s` en `wifi` y `api`; se ve en el log serie). El control local sigue conmutando el relé según el aire. Al volver la red, Home Assistant reconecta |
| B10 | Rehabilitación manual | Después de B3, reconectar el SHT45 | El relé no se cierra solo. Solo vuelve a funcionar cuando el operador enciende «Calefacción habilitada» |
| B10a | Retirada de permiso y acceso directo | Deshabilitar calefacción durante demanda; reactivar antes del siguiente chequeo; repetir con alarma y tras recuperación; revisar entidades HA | El comando OFF se emite al retirar permiso sin esperar al intervalo; medir apertura real. No cerrar antes de 60 s desde el último OFF comandado, aunque persista demanda. Alarma exige rearme manual. Relé y termostato internos no mandables; estado publicado de solo lectura. |
| B11 | Declaración sin sensor | Revisar las entidades en Home Assistant | Aparecen «Núcleo del bloque» y «Mapa térmico» con el texto `sin sensor`. No hay entidades `T núcleo`, `T base`, `T centro`, `T parte superior` ni `dT núcleo-aire` |

**Dentro de B10a (sin pruebas adicionales de montaje):** verificar demanda sostenida, rearme rápido y corte por fallo durante los 60 s mínimos de marcha. Registrar marcas de tiempo del comando, del contacto y de la demanda; el mínimo OFF de 60 s se conserva incluso tras una interrupción de seguridad. No prolongar el encendido para cumplir el mínimo ON si desaparece permiso o demanda; el tiempo mínimo de marcha del termostato puede no coincidir con el contacto tras una interrupción. Confirmar que OFF repetidos no reinician la espera y que el control vuelve a funcionar cuando hay permiso y demanda válidos. El script se evalúa cada 5 s y en la acción de calefacción; no se afirma latencia física sin ensayo. En HA retirar entidades antiguas de control del relé/termostato y verificar consumidores (histórico/automatizaciones): usar el estado comandado de solo lectura y el permiso del operador. No desplegar hasta superar banco, compilación y revisión independiente.

La lectura de GPIO26 con multímetro durante B1 y B2 es el único dato del arranque que el firmware no garantiza por sí mismo. El firmware solo fija el pin después de iniciar.

**B12. Intervalo entre reset y setup (manda el hardware).** Con un módulo de disparo ALTO, el nivel físico del pin es el estado lógico XOR `inverted`. Con `relay_active_low: "false"` (`inverted: false`) y `restore_mode: ALWAYS_OFF`, el OFF lógico es LOW. Pero entre que se suelta el reset (o vuelve la energía) y que ESPHome configura GPIO26, el pin lo gobiernan el ROM y el bootloader, no el YAML. Para medirlo:

- Usar un osciloscopio o analizador lógico sobre GPIO26 (o IN1) y EN, disparando con el flanco de subida de EN. Si no hay, usar un LED de bajo consumo en IN1 con grabación de video en cámara lenta.
- Probar reset por EN y corte/retorno de energía, con repeticiones suficientes para observar el contacto. Registrar cantidad y resultado; 10 + 10 es referencia de ensayo extendido, no cuota automática. Si no se descarta un cierre transitorio, no energizar potencia.
- Anotar la duración hasta que GPIO26 queda en LOW fijo y cualquier pulso o nivel alto que aparezca en ese intervalo.
- Hacer la misma medición en GPIO25 y GPIO27.
- **Pasa** si GPIO26 no presenta ningún nivel alto capaz de cerrar el relé (el contacto COM–NO no muestra continuidad en ningún intento). Cualquier pulso visible se anota. Si cierra aunque sea brevemente, se añade un pull-down externo y se repite B2 y B12.

Ningún pin tiene demostrado que no emita pulsos en el arranque, ni siquiera GPIO26. B2 y B12 son la evidencia.

### B13–B17 — Regresiones de remediación (pendientes; sin red eléctrica)

| ID | Ensayo | Aceptación |
|---|---|---|
| B13 | Inspección API/HA tras actualizar entidades; intentar comando directo de relé y cambio de modo/consigna | Relé y termostato internos, ninguna ruta directa; el estado comandado del relé es de solo lectura. Retirar entidades antiguas de HA y adaptar cualquier consumidor antes de campo. |
| B14 | Habilitar/deshabilitar durante demanda, antes de los 90 s, con ventilador detenido, sensor inválido y sobretemperatura; repetir con demanda persistente | Contacto nunca cierra sin todos los permisos; OFF inmediato al deshabilitar y sin reactivación hasta nueva habilitación tras alarma. Comprobar estado desde multímetro, no solo UI. |
| B15 | Provocar cruces de límite en varios puntos del ciclo de muestreo de 5 s | Registrar las cuatro marcas de tiempo de B7. DEC-034 propone ≤15 s desde evento físico y ≤5 s más ejecución desde lectura detectada; timeout 30 s y evaluación de seguridad 5 s proponen una detección de sensor ausente ≤40 s desde la última lectura válida. Medir cada resultado; no declarar el criterio satisfecho por cálculo. Mantener No-Go hasta revisión técnica y evidencia de banco. |
| B16 | SCD30 y compensación ASC | No aplica al montaje mínimo vigente: SCD30 fue retirado de la incubadora. No conectar ni añadir una prueba de calibración ASC a este firmware. |
| B17 | Inducir demanda y retirarla repetidamente; detener ventilador durante tiempo mínimo de marcha | Medir tiempos y demostrar que las protecciones interrumpen el relé independientemente del temporizador. Los valores de contacto siguen pendientes de ficha técnica. |

Resultados B13–B17: pendientes; no se han ejecutado en hardware. Estos criterios no autorizan carga biológica ni uso con tensión de red.

## 4. Registro de visita con termómetro infrarrojo (DEC-023)

DEC-023 sustituye las sondas por aire continuo (SHT45), un testigo de aire con registro manual (Inkbird) y superficies medidas con infrarrojo en cada visita. **Las lecturas infrarrojas son comparativas: bolsa contra aire, bolsa contra bolsa y visita contra visita. No son temperaturas de núcleo ni de sustrato.** Se registran por bloque, con fecha, hora y operador.

Preparación, una sola vez:

- Marcar un punto fijo en cada bolsa.
- Pegar parches fijos de cinta mate sobre el acero, las juntas, los apoyos de madera y el piso. El metal desnudo y el Mylar falsean la lectura.
- Anotar el modelo del termómetro y su emisividad configurada, y no cambiarla entre visitas.

Hoja por visita (una fila por punto):

| Fecha | Hora | Operador | T aire SHT45 (HA) | T aire Inkbird | Punto (bolsa N / parche) | Lectura IR | Diferencia contra el aire SHT45 | Observaciones |
|---|---|---|---|---|---|---|---|---|
| | | | | | | | | |

- Lo que no se midió se deja en blanco. No se estima.
- Este protocolo no fija umbrales para la diferencia bolsa−aire (no hay fuente). Según el criterio de revisión de DEC-023, se reabre la decisión si una bolsa marca de forma repetida una superficie claramente más caliente que las demás o que el aire, si aparece daño compatible con calor, antes de cargar más de cuatro bolsas, o si se consigue al menos una sonda.
- En Setas OS y en la ficha del lote, el núcleo figura como «sin sensor», no como «en rango».

## 5. Hoja de resultados del banco

| Ensayo | Fecha | Commit del YAML | Resultado (pasa / falla / no ejecutado) | Medición (V, continuidad, tiempo) | Operador |
|---|---|---|---|---|---|
| P1–P4 | | | | | |
| B1 | | | | | |
| B2 a–d | | | | | |
| B3 | | | | | |
| B4 | | | | | |
| B5 | | | | | |
| B6 | | | | | |
| B7 | | | | | |
| B8 a–b | | | | | |
| B9 | | | | | |
| B10 | | | | | |
| B11 | | | | | |
| B12 (GPIO26 / 25 / 27) | | | | | |

## 6. Pendientes que este banco no cierra

- **P-GPIO (documentación NO VERIFICADA):** no se pudieron abrir esphome.io ni espressif.com desde la red de la sesión. La lista de pines de arranque {0, 2, 5, 12, 15} sale del código del validador de ESPHome 2026.10.2 (`esp32/gpio_esp32.py`), no de la hoja de datos.
  - GPIO12 es de arranque (confirmado).
  - Que GPIO14 emita un pulso en el arranque no está verificado en fuente primaria. No se usa, pero si se reasigna algún pin, se trata como un riesgo que hay que medir.
  - GPIO16 y GPIO17 los ocupa la PSRAM en los módulos WROVER. No se usan sin confirmar que la placa es WROOM-32.
  - Los pines usados (26, 25, 27, 21, 22) son aceptables en WROOM-32. B2 y B12 miden su comportamiento en el arranque.
- **Tiempos mínimos del relé, sin fuente primaria y en discrepancia:**
  - YAML: `min_heating_off_time` 60 s, `min_heating_run_time` 60 s, `min_idle_time` 30 s.
  - Plantilla de `05_equipment/environmental_control.md`: `min_heating_off_time` 300 s, `min_idle_time` 30 s.
  - `05_equipment/plan_ha_v1.md:31`: `min_idle_time` 120 s.

  Protegen el contacto, no el proceso. No se cambian hasta tener la ficha del relé y del calefactor.
- `fan_min_rpm` (500), `fan_arranque_gracia_s` (20 s) y los 2 pulsos por vuelta son valores de diseño sin ficha del ventilador.
- `aire_max_c` (28 °C) no tiene fuente como límite de aire: es el tope del núcleo de `01_species/lentinula_edodes.md`. Se reemplaza cuando la especificación del lote (DOC-0122) defina la banda.
- La ficha del módulo de relés para carga de red (corriente y tensión de contacto) y la potencia real del calefactor (DOC-0123, compuertas 5 y 6).
- Los documentos del KB que todavía describen la variante con DS18B20 (DOC-0123 §1 compuertas 7–8, §3, §5 y §7; DOC-0122 «Cómo se traduce al firmware») requieren una actualización con autorización según `knowledge_base/AGENTS.md`. Este archivo no los modifica.
