---
title: "Ficha operativa — piloto de shiitake, 30 bolsas v1"
document_id: DOC-0162
category: operations
load_priority: selective
status: draft
confidence: low
last_reviewed: 2026-12-24
related_documents:
  - lote1_shiitake_especificacion_ambiental.md
  - piloto_shiitake_incubacion_protocolo.md
  - operational_commissioning.md
  - quality_control.md
  - batch_tracking.md
  - ../02_substrates/shiitake_pellets_microlote_receta_v1.md
  - ../02_substrates/manual_monte_jongas_shiitake_pellets_transcripcion_2026-10-27.md
  - remojo_shiitake_sop_piloto_v1.md
  - ../DECISIONS.md
---

> Extracción gobernada por SCD30 solicitada por el propietario: extensión de banco pendiente de selección de extractor/interfaz, firmware, validación térmica y aprobación de umbrales. El montaje mínimo histórico no incluye extracción automática; no confundirlo con el objetivo actualizado. Ver guía de armado en esphome/GUIA_ARMADO_INCUBADORA_PRINCIPIANTES.md. Mantener recirculación continua independiente y entrada de reposición protegida.


# Ficha de ejecución — 30 bolsas

**Estado:** propuesta de ejecución y revisión de compuertas para el piloto ordenado por el propietario el 2026-12-01. DEC-033 conserva la formulación y escala aprobadas. DEC-034 (propuesta en este PR) define la simplificación, sujeta a revisión/merge. No demuestra instalación, cierre térmico ni inoculación. 30 bolsas inoculadas de 2,2 kg cada una; los testigos de proceso son aparte, y no se cuentan como producción. No hay autorización comercial.

## 1. Preparación (Monte Jongas DOC-0125, pp. 1–13; DOC-0127)

| Ingrediente, tal como viene | 1 bolsa | 5 bolsas | 30 bolsas |
|---|---:|---:|---:|
| Pellets de madera dura, humedad supuesta 8 % | 688,76 g | 3,444 kg | 20,663 kg |
| Salvado de trigo, 12 % | 180,02 g | 0,900 kg | 5,401 kg |
| Ca(OH)₂ seco | 7,92 g | 0,0396 kg | 0,238 kg |
| Agua añadida | 1.123,30 g | 5,616 kg | 33,699 kg |
| Sustrato húmedo | 2 kg | 10 kg | 60 kg |
| Spawn de grano | 200 g | 1 kg | 6 kg |
| Masa inoculada | 2,2 kg | 11 kg | 66 kg |

80/20 base seca, cal 1 % de la base seca excluyendo cal, humedad 60 % base húmeda antes de spawn. Materia seca inicial total 24 kg (incluye mineral, excluye spawn). Humedades estimadas son explícitas, no mediciones. Usar seis tandas de mezcla de 10 kg si resulta cómodo; no presupone cinco bolsas por ciclo del 1941X. Para otras humedades: base seca = masa húmeda objetivo × 0,40 / 1,01; pellets = base × 0,80 / (1−humedad); salvado = base × 0,20 / (1−humedad); cal = base × 0,01; agua = masa objetivo − ingredientes recibidos. No cambiar receta por bolsa; registrar ajustes y recalcular.

1. Verificar madera dura identificada sin aditivos/tratamientos, lote de pellets y salvado fresco, bolsas PP y filtros aptos para ciclo, báscula y pH-metro. Si no hay horno, usar humedades declaradas/estimadas y prueba del puño; medir una muestra por lote de materia prima cuando sea posible. No simular datos.
2. Por tanda de 10 kg: hidratar pellets con ~3,6 kg de agua caliente, dejar deshacer, mezclar salvado y cal con protección de ojos/piel/vías respiratorias adecuada; añadir gradualmente el resto calculado (~2,02 kg). Registrar masa final; mezcla compacta sin gotas. Medir pH en una muestra representativa por tanda con método fijo (propuesta técnica: suspensión 1:5 masa de sustrato húmedo:agua destilada, 15 min de reposo, pH-metro calibrado; indicar que la medición no equivale necesariamente al método del manual). Referencia de Monte Jongas 5,5–6,0; si hay desviación, registrar y revisar con propietario antes de embolsar/procesar; no añadir ácido/cal a ciegas. No se impone un rango de liberación distinto sin evidencia.
3. Llenar bolsas de 2,0 kg sin compactar excesivamente; identificar tanda y carga térmica. No sobrecargar ni obstruir el paso de vapor; solo configuración aceptada por servicio competente/fabricante y cualificada para esa masa, geometría y distribución. Monte Jongas cita 121 °C / 90–120 min; es referencia, no ciclo autorizado a 2600 m. Manual 1941X gobierna operación segura, no modifica presión ni dispositivos de seguridad. Ver §2.
4. Enfriar bolsas cerradas en área limpia hasta temperatura representativa del producto inferior a 25 °C (referencia manual). Aceptar spawn trazable y viable; abrir el menor tiempo posible, inocular 200 g por bolsa y sellar. Una sola receta/dosis. Registrar fecha real; Setas OS genera SDP-AAMMDD-SHI-Rnn y bolsas -Bnn. Si hay distintas fechas de inoculación, generar lotes por fecha bajo el mismo programa de 30 bolsas; registrar cada thermal_cycle_id.
5. Incubar según §3. No abrir bolsas por calendario. Registrar colonización visible, pardeamiento, contaminación y masa. Cualquier sospechosa se aísla sin abrir en cámara.

## 2. Comisionamiento mínimo: evidencia proporcional, no repetir ensayos ya demostrados

| Antes de | Evidencia mínima |
|---|---|
| Usar equipo a presión | G1: incorporar registro del comisionamiento declarado completo: identidad del equipo, revisión de integridad y manómetro, manual aplicable, protecciones funcionales, operador competente. Si hay dudas, servicio técnico; no modificar válvulas, manómetro, tapa ni atravesar recipiente con cables. |
| Procesar las 30 bolsas | G2: revisar evidencia térmica disponible para carga representativa de 2 kg; si no existe, una calificación instrumentada representativa con sensor/registrador apto para vapor a presión, punto frío investigado, indicador apropiado y revisión técnica competente. Definir número de corridas por evidencia y riesgo; si faltan resultados o son discordantes repetir. Mantener trazabilidad y registro de cada ciclo (carga, presión, purga, tiempo, indicador, desviaciones). Los indicadores no sustituyen temperatura del producto. |
| Inocular | G3/G4: aceptar bolsas/filtros/sellos y área de inoculación; controles A/B y spawn C trazables, según evidencia existente o protocolo acordado. Como mínimo testigo representativo cerrado y control de manipulación en configuración nueva; evaluación de spawn con blanco y documentación de pureza/vigor. No declarar ausencia de contaminación a partir de una inspección corta; revisar evidencia con responsable, repetir ante desviación. Resultados pendientes no equivalen a Go productivo. |
| Comprometer escala comercial | G5, 3 corridas PQ-1 y F₀ candidato cuando se justifique, campaña metrológica completa y repetición microbiológica. La ficha no elimina estos criterios de investigación ni declara esterilidad comercial. |

No se reduce la seguridad de G1 ni se acepta un ciclo sin penetración documentada. Se aprovechan certificados/registros previos para evitar repetir trabajo; si los requisitos mínimos no se pueden demostrar, retener y consultar servicio competente. El objetivo es una hoja de cierre por configuración, no una campaña industrial como requisito del aprendizaje. Los 90–120 min del manual Monte Jongas se contrastan con el perfil de producto; no se fija presión ni duración nuevas en esta ficha. Las operaciones de autoclave se ejecutan únicamente conforme al manual aplicable.

## 3. Incubadora mínima (dimensiones pendientes de verificación)

La cota de diseño 80 × 60 × 100 cm difiere de los 90 × 60 × 80 cm comunicados en la guía física. Medir interior útil y soportes antes de aceptar la carga de 66 kg.

Usar la estructura existente: estantes firmes y lavables dimensionados para al menos 66 kg más accesorios, bolsas separadas del calefactor, paredes y otras bolsas, paso de aire libre y acceso visual. Comprobar físicamente que caben las 30 bolsas sin apilamiento apretado; distribución por niveles según geometría real, no número de estantes inventado. Ventilador de circulación de funcionamiento continuo, instalación por verificar, sin chorro directo. Ventilación pasiva protegida contra insectos/polvo. Sin humidificador ni extractor automático de CO₂ en incubación.

**Control:** ESP32 existente + Klanata FS304 SHT45 candidata a altura media de carga (validar según protocolo de banco; breakout protegido como alternativa) + un relé interno + ventilador con tacómetro y protecciones físicas independientes. Mantener el calefactor existente solo si apto para ese montaje, aislado de materiales combustibles y con revisión eléctrica competente. Termostato de corte independiente, fusible térmico, diferencial, gabinete, conductor/tierra y protecciones de circuito según carga; no puentear. No añadir cables calefactores, MOSFETs, PLC, Raspberry Pi ni electrónica de red para cerrar este piloto. Si el calefactor actual no es apto, usar una solución comercial certificada y adecuada al recinto; no energizar un montaje improvisado a 120 V. El circuito de potencia lo revisa una persona competente. ESP32 gobierna localmente; WiFi/HA registran, no son requisito de control. No controlar HR ni CO₂; SCD30 queda fuera del firmware mínimo, disponible para fructificación.

- Aire: 22 °C, histéresis 0,5 °C (demanda alrededor de 21,5/22,5; tiempos mínimos y dinámica pueden ampliar la banda), alarma >28 °C. Incubación oscura o en penumbra, sin automatizar luz.
- Medida independiente: Inkbird de aire en una segunda posición y una sola sonda/logger independiente apta para núcleo en bolsa testigo representativa, sin añadir programación ni contaminar producto. Si la sonda exige perforar, usar un bloque indicador separado y no comercial, con preparación aséptica y barrera apropiada; no reutilizar como alimento. Si no hay equipo apto, conseguirlo prestado o usar solución sencilla verificada; no confundir superficie IR con núcleo. Núcleo 28 °C y diferencia núcleo–aire 5 °C se conservan como límites de diseño/revisión, no como tolerancia biológica demostrada. Si núcleo alcanza límite o diferencia persiste, detener calor, revisar ventilación/espacio y carga con responsable. No instalar mapa DS18B20 permanente; mover Inkbird entre posiciones durante la prueba sin perder testigo de control. El ESP32 conserva «sin sensor» para núcleo automático; el registro independiente se anota aparte.
- Montaje lógico: SHT45 I²C (GPIO21/22, 0x44) → ESP32 → relé calefactor GPIO26; tacómetro GPIO25; indicador GPIO27. Confirmar compatibilidad de señal/entrada y estado seguro sin alimentación en banco de baja tensión; no usar este esquema como plano de 120 V.
- F-04: lectura SHT45 cada 5 s, timeout 30 s, evaluación seguridad cada 5 s; objetivo de banco desde cruce físico del umbral hasta apertura de contacto ≤15 s, desde lectura que supera umbral ≤5 s más retardo de ejecución; medir ambos y corregir antes de energizar. No es garantía de protección; corte físico independiente. Fallo de sensor: ≤30 s desde última lectura válida + evaluación, medir ≤40 s. Mantener pruebas de ventilador y reinicio.

## 4. Pruebas simplificadas de campo

Una hoja, sin duración fija de 14 días o 72 h por fase: aprovechar series de la prueba nocturna anterior si se dispone de identificación, posición y condiciones. Si no, realizar al menos una noche representativa de frío y una prueba con masa equivalente a la carga de 30 bolsas (se pueden integrar con el mismo ciclo nocturno si el vacío ya está documentado); comprobar también máximos diurnos. Registrar temperatura mínima/máxima, duración, respuesta al corte, recuperación y desviación con Inkbird. Repetir solo si no representa condiciones reales o falla un criterio. La masa simulada caracteriza inercia, no calor metabólico.

| Prueba | Evidencia breve / criterio |
|---|---|
| Inspección | Montaje y potencia revisados; espacio, circulación, protecciones independientes; sin riesgo eléctrico/incendio. |
| Banco sin 120 V | Relé abierto al arranque/reset y con controlador sin alimentación; abrir al desconectar sensor, detener ventilador, superar límite y quitar habilitación; comprobar que alarma exige rearmado, que no puede encenderse directamente y que no depende de WiFi. Registrar fecha, commit, contacto real y latencias. No saltar fallos esenciales. |
| Noche y carga simulada | Aire alrededor del objetivo, registrar máximos/mínimos y diferencias posicionales; no hay excursiones de seguridad ni alarmas sin explicación; la banda y uniformidad se interpretan descriptivamente, no por un porcentaje artificial. |
| Primera carga real | Capacidad de 30 bolsas comprobada, núcleo testigo disponible, aire y testigo independientes observados; vigilar especialmente durante el aumento de colonización; revisar diariamente al comienzo y tras anomalía. Si la carga no cabe o el calor interno no es observable, no afirmar que 30 bolsas simultáneas están calificadas. |

No exige mapa permanente ni repetir 48–72 h de comparación de cuatro DS18B20. Cierre con responsable y evidencia; duración flexible, no eliminación de condiciones de seguridad. Antes de disponer las 30 bolsas juntas se resuelve DEC-023 mediante el único testigo independiente; no hace falta integrarlo al ESPHome. Criterios de incubación y registros se revisan al cerrar el lote o 2027-03-01, lo primero.

## 5. Desarrollo biológico (referencias, no calendario de liberación)

| Fase | Referencia Monte Jongas / observación |
|---|---|
| Colonización | 20–25 °C, oscuridad o penumbra, 3–6 semanas orientativas; registrar porcentaje visible y días, no abrir. **Para este lote no rige esta banda sino la del piloto aprobado: 22 °C con banda 20–24 °C (DOC-0122, DEC-033).** |
| Maduración | Pardeamiento progresivo, 7–12 semanas o más; observar colonización completa, corteza firme y uniforme, ausencia de deterioro; cepa desconocida, no inducir por fecha. |
| Inducción | Monte Jongas propone choque o remojo 12–24 h; no se presume necesario. Cuando maduro, definir una comparación exploratoria si responsable aprueba; seguir SOP de higiene DOC-0161, agua y disposición verificadas antes de remojar. |
| Fructificación | 15–21 °C y 85–90 % HR, referencias de manual. **Esa banda corre por encima de la canónica de la KB: `../01_species/lentinula_edodes.md` y `../metadata/species.yaml` dan 12–18 °C para cepa de clase media, 8–14 °C si es fría, con setpoint de referencia 15 °C. Como la clase térmica de nuestra cepa es desconocida (DEC-019), tomar 21 °C sería apostar a cepa de clase alta. La divergencia se resuelve en la especificación de etapa, no aquí.** Documentar esa especificación antes de transferir. Caudal real/CO₂ y morfología; luz tenue blanca en fotoperiodo registrado, sin valor universal. |
| Cosecha | Registrar masa fresca por bolsa/oleada, calidad y descarte observable, sin cuota Grade A. |

## 6. Una ficha de registros (imprimir o transcribir a Setas OS)

Fecha inicio: ___   Responsable: ___   Spawn proveedor/lote/elaboración: ___   Estado recepción: ___
Pellet especie/proveedor/lote/humedad: ___   Salvado lote/humedad: ___   Cal: ___
Carga y revisión G1–G4: ___   Versión firmware/fecha prueba: ___   Instrumentos: ___

| Tanda | Fecha | Pellets kg | Salvado kg | Cal g | Agua kg | pH/método | Carga térmica ID | Resultado / desvío |
|---|---|---:|---:|---:|---:|---|---|---|
| | | | | | | | | |

| Bolsa ID | Fecha | Carga térmica | Posición | Masa inicial | Colonización/pardeamiento | Contaminación/fecha | Masa cosechada por oleada | Disposición |
|---|---|---|---|---:|---|---|---|---|
| | | | | | | | | |

| Fecha/hora | Aire control mín/máx | Aire Inkbird | Núcleo testigo | Relé/alarma | Observación y acción |
|---|---|---|---|---|---|
| | | | | | |

30 unidades observacionales, no 30 réplicas independientes para temperatura o esterilización. Agrupar resultados por carga térmica, fecha y posición; una incubadora es una unidad ambiental. BE = cosecha fresca total / materia seca inicial de sustrato (sin spawn) × 100, reportar pérdidas y kg vendible aparte. CQ07 se retira como contradicción resuelta por DEC-028; no perseguir cuota Grade A ficticia. Clasificación comercial posterior basada en comprador y resultados. Sin metas numéricas de rendimiento inventadas.

## 7. Evidencia externa y límites (revisión 2026-12-01)

- DOC-0125, Monte Jongas, octubre 2026, pp. 1–13: manual proporcionado por el propietario, referencia técnica Tier 2, transcripción en repositorio. No ensayo local.
- [Utilizing Agrobyproducts: Potential Alternative Substrates for Cultivation of Lentinula edodes (2025)](https://doi.org/10.3390/fermentation11050245), §2.1–2.3: 55–60 % humedad, pH 5–6, 20–25 °C y oscuridad; 80–90 % HR en fructificación. Texto completo consultado, Tier 1; otra cepa, mezcla, tratamiento y geometría. Apoya plausibilidad, no valida 1 % Ca(OH)₂ ni ciclo.
- [A first trial to supplement local hardwood sawdust at the first soaking for the cultivation of Shiitake](https://pmc.ncbi.nlm.nih.gov/articles/PMC11867041/): fragmentos indexados de métodos reportan 20–22 °C y 60–70 % humedad de sustrato; acceso completo bloqueado por CAPTCHA, usar como apoyo limitado, no cierre de pregunta.
- [Substrate Optimization for Shiitake Production in Ethiopia (2023)](https://doi.org/10.3390/jof9080811): métodos consultados en resultado indexado, 25 °C y 3 % spawn; confirma variabilidad de práctica, no superioridad de 10 %.
- [All American 1941X, ficha y manual oficial de junio 2023](https://www.allamerican1930.com/products/1941x-sterilizer): páginas 1 y 4 del manual revisadas visualmente; corrección por altitud, vapor y operación segura. No es validación de sustrato. Consultar edición aplicable al serial y uso previsto.
- [ESPHome Thermostat](https://esphome.io/components/climate/thermostat/): documentación oficial de histéresis y tiempos de protección. Los 5 s/30 s y latencias son requisitos técnicos propuestos, no mediciones.
