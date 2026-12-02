# Paquete de remediación del piloto — 2026-12-01

Base de trabajo: main al abrir rama (7f7b97a825222c13bf90d11472332dccc2c6bff0). Alcance: auditoría F-01–F-06, A-01/A-03–A-07, C-01/C-02. Investigación/plan de verificación consultivo: no cambia DEC-019, DEC-023, DEC-025, DEC-028, DEC-030 ni DEC-033. No hay mediciones ni liberaciones nuevas.

## Matriz de estado y aceptación

| Hallazgo | Resultado documental o de software | Validación/decisión pendiente |
|---|---|---|
| F-01 | Relé y termostato internos; espejo comandado de solo lectura | B13, integración HA y consumidores de entidades; comprobar contacto real |
| F-02 | Única ruta de encendido condicionada a estabilización, habilitación, demanda, sensores y alarmas; OFF explícito | B14, fallos, arranque y recuperación |
| F-03 | SCD30 retirado del firmware mínimo de incubación según DEC-034; ASC no aplica aquí | Validar montaje mínimo; reservar calibración/configuración de SCD30 para el módulo donde se instale |
| F-04 | Muestreo SHT45 5 s, timeout 30 s y chequeo 5 s; distinguir latencias física y desde lectura | DEC-034 propone objetivos de banco; B15 pendiente. No inferir tiempos físicos ni declarar pase |
| F-05 | Conserva 60/60/30 s actuales de incubadora, discrepancia declarada | Ficha de módulo, relé, calefactor y ensayo B17; no cambiar temporización por conjetura |
| F-06 | Matriz de calificación propuesta del 69 Pro; DEC-025 sigue vigente | M1/M2 y pruebas 1–6 en banco, caudal, humedad y recuperación |
| A-01 | Referencias de DOC-0128 y DOC-0162 reconciliadas; no duplicar hojas de ejecución | DEC-034/DOC-0162 siguen propuestos; aprobación y compuertas antes de uso |
| A-03 | Método candidato de pH y hoja de datos, sin criterio numérico nuevo | Método, tolerancia, criterio de aceptación y resultado por carga aprobados |
| A-04 | Lista de evidencias G1–G5 para adjuntar a ficha existente | Registros originales no aportados; ningún Go inferido |
| A-05 | Se distingue DEC-033 de literatura y de valores aún no aprobados | Curación posterior de catálogos y fichas con evidencia y autorización si cambian rangos |
| A-06 | Revisión DEC-023 explicitada antes de >4 o calificación de 30 | Decisión del propietario, instrumentación, pruebas |
| A-07 | Plantilla candidata de especificación de fructificación | Madurez, clase térmica, mediciones, aprobación por fase |
| C-01 | Estado documental SH01–03 y CQ07 reconciliado | Evidencia biológica y comercial aún pendiente |
| C-02 | Bloque, carga y cámara distinguidos como unidades de observación/intervención | Diseño y análisis antes de comparaciones |

## A-04 — Evidencia de comisionamiento 1941X (no es acta de cierre)

El propietario declaró comisionamiento completo el 2026-12-01 según [CURRENT_OPERATIONS](../../knowledge_base/CURRENT_OPERATIONS.md). No se adjuntaron certificados, curvas o resultados originales a esta tarea. Usar la ficha de cierre de [DOC-OPS-COMM-001](../../knowledge_base/06_operations/operational_commissioning.md) sin duplicar datos ni inferir resultados.

| Compuerta | Adjuntos solicitados | Estado de evidencia |
|---|---|---|
| G1 | Serial, manual aplicable, informe competente de integridad/manometría y calibración; presión corregida y ambiente | No aportado |
| G2 | Configuración representativa de 2 kg; series de producto y cámara, punto frío, protocolo de letalidad e indicadores con controles y trazabilidad | No aportado |
| G3 | Hoja PQ-2 A/B con n, ciclo, fechas, sellos, observaciones y fotos | No aportado |
| G4 | PQ-2 C, lote/fecha/recepción del spawn y blanco | No aportado |
| G5 | Bloques por ciclo, horas, trabajo, costo y ocupación observados | No aportado |

Registrar archivo original, fecha, autor, versión, instrumento, incertidumbre, identificador de ciclo y decisión humana. G1 antes de ensayos presurizados; G1–G4 antes de inoculación productiva; G5 antes de comprometer escala/capital comercial. No recomendar presión, tiempo ni sustitución de dispositivos de seguridad.

## A-06 — Revisión DEC-023

La excepción de cuatro bolsas no autoriza 30. Propuesta preferente para revisar: instrumentar uno o más bloques indicadores representativos y mapa térmico multipunto, verificar lectura, incertidumbre, ubicación, aislamiento eléctrico y retorno a protecciones de núcleo antes de calificar la carga. La cantidad y ubicación de sondas dependen de la calificación de distribución, no de un número arbitrario. Comparar con alternativa de mantener la excepción solo para la escala autorizada y posponer el lote de 30. No introducir bolsas como ensayo para resolver un requisito previo sin autorización separada. Mantener IR como observación de superficie; aire a 22 °C no demuestra temperatura de núcleo ≤28 °C. No se modifica firmware a modo núcleo mientras falten diseño y revisión. Estado: pendiente decisión/validación.

## A-03 — Método de pH candidato, no SOP aprobado

Propuesta de medición comparativa: definir extracción acuosa 1:5 en masa (sustrato húmedo:agua deionizada), homogenizar muestras representativas de varias posiciones, fijar y registrar tiempo de equilibrado, temperatura, calibración con tampones que abarquen el pH previsto (pH 4/7 o 7/10 según lectura) y criterio de estabilidad del instrumento. Usar duplicados de extracción y conservar lecturas individuales. Comparar mezcla antes del ciclo y muestra testigo post-ciclo enfriada, sin abrir bolsas de producción liberadas. Anotar base de relación, agua, lote, hora, medidor/electrodo, pendiente/calibración, incertidumbre y operador. Este método es candidato, no se afirma equivalencia con la lectura directa de la fuente Monte Jongas. Fijar tiempos, tolerancia entre duplicados y criterio de aceptación antes de usar resultados para liberar. El 5,5–6,0 externo no es umbral aprobado ni objetivo de corrección automática; 1 % de Ca(OH)₂ sigue en DEC-033. Retener si falta criterio/medición aprobados, no corregir con adición de cal improvisada.

| Registro | Valor |
|---|---|
| ID de mezcla/ciclo y lote de insumos | pendiente |
| Método/ratio/temperatura/tiempo | pendiente |
| Fecha, equipo, calibración e incertidumbre | pendiente |
| Lecturas pre y post y dispersión | pendiente |
| Criterio de aceptación y decisión aprobada | pendiente |

## F-05 — Temporización del contacto

Comparar módulo de relés real (modelo, corriente de carga resistiva, tensión de bobina/entrada, ciclos, hoja técnica, contacto NO, potencia nominal), calefactor y método de accionamiento. Revisar 60 s mínimo OFF, 60 s ON y 30 s idle (incubadora) frente a 300/60/30 de plantilla y 120 s idle del plan histórico. Proponer valores con cálculo de frecuencia y ficha; pruebas B17, demanda alternante, arranque y corte inmediato por protección; no relajar interbloqueos por mínimos de marcha. Sin ficha real no hay valor unificado aprobado. Protecciones físicas independientes y revisión eléctrica siguen obligatorias.

## F-06 — Calificación de Controller 69 Pro

Aplicar [DEC-025](../../knowledge_base/DECISIONS.md) y [respaldo manual](../../knowledge_base/05_equipment/environmental_control.md). Un controlador por cámara; el segundo en reserva hasta decisión. No accionar H4/T7 con bloques hasta cumplir M1/M2 y pruebas 1–6. Propuesta de registro sin resultados:

| Prueba | Evidencia y criterio |
|---|---|
| Identificación e instalación | Modelo/serial, puerto UIS, carga, sonda fuera del chorro, controlador fuera de humedad; manual aplicable |
| Comparación T/HR | Series co-localizadas con referencia calibrada en rango relevante; verificar criterio DEC-003 y limitaciones por condensación |
| M1 | Exportación CSV/historial que demuestre fecha, puerto y nivel/estado, o señal independiente fechada; si no, manual |
| H4 | Curva caudal/nivel con ducto y filtro reales; mapa de aire y registro de CO₂ independiente; no inferir ACH del nivel |
| T7 | Rango alto de HR, recuperación, condensación/agua libre, comportamiento sin UIS; comprobar pantalla/estado físico |
| Cortes | Ensayos vacíos y seguros de pérdida WiFi, energía, UIS, app; anotar estado de salida y tiempo |
| M2 | Procedimiento manual probado por cuidador, nivel/ajuste aprobado por ficha de lote y aviso; no mezclar cámaras |

M3–M8 y pruebas originales se mantienen; esta lista complementa, no sustituye DEC-025. Evidencia de cada prueba: pendiente. Registrar actuación real/indirecta por separado de estado comandado y de medición ambiental.

## A-07 — Especificación de fructificación candidata (versión 0, sin aprobar)

Lote/cepa: pendiente trazabilidad; cepa no identificada por DEC-019, clase térmica desconocida. Referencias bibliográficas por especie y DOC-0150 no son consignas. No copiar automáticamente parámetros de Hericium/Pleurotus.

| Fase | Criterio de entrada | T aire / HR / CO₂ / caudal / luz | Criterio de salida |
|---|---|---|---|
| Maduración en bolsa | Colonización y condición sanitaria observadas | pendiente por fase | Pardeamiento/madurez documentados, criterio aprobado |
| Inducción | Madurez, masa y criterio de inducción aprobados | pendiente; definir método, duración y rehidratación si corresponde | Primordios y respuesta registrada |
| Fructificación | Primordios y cámara calificada | pendiente; T/HR, CO₂, caudal medido, espectro, intensidad y fotoperiodo | Cosecha por criterio observable |
| Recuperación entre oleadas | Cosecha registrada y bloque apto | pendiente; masa/agua, ambiente y duración | Nueva inducción o disposición aprobada |

Campos por versión: fuente y fuerza de evidencia, sensor/ubicación/calibración, objetivo y banda, histéresis, alarmas, pérdida de datos, fallback, registro de actuaciones, método de evaluación, criterios de promoción y responsable/fecha. Validar DEC-025 y caudal instalado antes de automatizar; piloto no libera venta ni vida útil. Firma y fecha de aprobación: pendientes.

## Pruebas y límites

Cambios de software son candidatos de banco, no comisionamiento. Verificar con `python3 -m unittest discover -s esphome -p 'test_*.py' -v`, `esphome config` con sustituciones sintéticas y `esphome compile` en entorno adecuado, además de los gates del repositorio y B13–B17. No registrar pruebas como pasadas sin salida. Revisar consumidores de entidades HA antes de sustituir firmware; conservar control local sin red. No grabar dispositivos ni accionar cargas desde este PR. No se cambia DEC-033, el límite de aire ni la receta canónica.
