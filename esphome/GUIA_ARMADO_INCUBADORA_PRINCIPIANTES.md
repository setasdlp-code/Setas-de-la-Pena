# Guía de armado para principiantes — incubadora
Borrador de banco, no comisionado. Calefacción físicamente desconectada durante todo el montaje de electrónica. Ver PROTOCOLO_BANCO_INCUBADORA_AIRE.md.

## 1. Identificar componentes
ESP32-WROOM-32, USB de datos, Klanata FS304 SHT45, Noctua, fuente compatible, Inkbird B, SCD30 y extractor independiente, módulo de relé. Fotografiar etiquetas, medir recinto interior y verificar soportes de 66 kg más accesorios. Cotas 90×60×80 y 80×60×100 cm discordantes.

## 2. Conectar Klanata
Con USB desconectado, identificar VCC, GND, SDA, SCL según documentación del vendedor; no inferir colores. VCC 3V3, GND GND, SDA GPIO21, SCL GPIO22. Dirección esperada 0x44, 50 kHz inicial. Comprobar pull-ups efectivos a 3,3 V y estabilidad del cable de 1,5 m; no agregar resistencias a ciegas. IP67 comercial no implica inmersión ni inmunidad a condensación. Suspender en aire central, lejos de placas y chorro directo. Comparar con Inkbird B y breakout en banco separado. Registrar equilibrio y retardo, errores durante 60 min como ensayo exploratorio.

## 3. Recirculación
Identificar variante Noctua y ficha. Si NF-P12 redux-1700 PWM confirmado, alimentación 12 V independiente y masa común para tacómetro GPIO25; verificar salida y pull-up a 3,3 V. Nunca 12 V en GPIO. Montar resguardo, soporte independiente y paso libre de aire. GPIO27 reservado alarma; GPIO26 calefactor. Noctua continuo, RPM verificadas. No regula extracción.

## 4. SCD30 y extracción
Nueva decisión solicitada por propietario: extracción por CO₂, independiente de recirculación. Identificar módulo SCD30, alimentación, niveles I²C y corriente antes de conectar. Dirección 0x61 esperada. Preferir segundo bus GPIO32/33 propuesto, sujeto a revisión global de pines, para no compartir fallos del cable largo del sensor térmico. Compensación de altitud 2600 m nominal; no configurar presión simultánea. ASC desactivada mientras no se demuestre exposición periódica a aire de referencia. Ubicar en aire mezclado, fuera de chorro, entrada y condensación. Ver https://esphome.io/components/sensor/scd30/ y https://sensirion.com/products/catalog/SCD30.
Extractor de bajo caudal regulable, con entrada pasiva protegida, descarga al exterior seguro y sin recircular gases a espacio ocupado. Identificar modelo y interfaz antes de asignar salida; no conectar motor a GPIO. Propuesta de banco: encender a 1500 ppm, apagar a 1000 ppm, lectura 10 s, timeout 30 s; parámetros experimentales de ventilación, no óptimos biológicos ni límites de seguridad. Si sensor inválido, alarma, ventilación de contingencia validada y bloquear liberación de lote; no cerrar recinto. Probar caudal real, ciclos, frío nocturno, pérdida de señal y recuperación con carga simulada. Medir aire de reposición y exterior. No usar SCD30 como alarma personal certificada. La ventilación de bolsas depende además de sus filtros (https://pmc.ncbi.nlm.nih.gov/articles/PMC3483392/). No fijar consignas de fructificación en incubación.
 
## 5. Firmware y banco
Validar YAML antes de grabar; secretos locales, no distribuir binarios con credenciales. DOC-0122 v2: esphome -s setpoint_c 22.0 -s histeresis_c 0.5 config incubadora_piloto.yaml. Repetir con compile y después run por USB únicamente sin potencia. Ver logs, estado de sensor, RPM, relé abierto. Probar contacto con continuidad en circuito desenergizado o carga de baja tensión; ejecutar protocolo de fallos completo. No se ha compilado ni flasheado esta revisión. La extensión CO₂ requiere firmware específico y validación; el YAML mínimo todavía no acciona extractor.

## 6. Potencia y liberación
Instalador competente verifica ambas resistencias, aislamiento, tierra, diferencial, sobrecorriente, corte térmico y fusible independientes, materiales, soportes y relé. No usar esta guía como plano de 120 V. Tras cierre documentado, ensayo supervisado con carga simulada y frío nocturno, comparar retardo FS304 y pérdida térmica por extracción. Conservar testigo independiente de núcleo según propuesta DEC-034 y distinguir de núcleo automático sin sensor. No cargar lote hasta aprobación de compuertas.
