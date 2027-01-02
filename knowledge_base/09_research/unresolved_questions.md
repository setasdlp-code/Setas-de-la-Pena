---
title: Preguntas Abiertas y Áreas de Investigación
document_id: DOC-0045
category: research
load_priority: on_request
last_reviewed: 2027-01-02
confidence: high
primary_sources:
  - Internal records
  - literature_audit_2026-07-23.md
  - facility_adaptation_literature_2026-08-03.md
  - high_altitude_microclimate_shiitake_hericium_2026-08-05.md
related_documents:
  - clases_termicas_induccion_shiitake_2026-12-25.md
  - investigacion_consultiva_dr08_dr16_2026-12-01.md
  - jerky_setas_procesamiento_2026-11-05.md
  - calidad_poscosecha_economia_shiitake_2026-11-04.md
  - literature_database.md
  - clima_iluminacion_cloudlab_844_2026-11-26.md
  - literature_audit_2026-07-23.md
  - facility_adaptation_literature_2026-08-03.md
  - high_altitude_microclimate_shiitake_hericium_2026-08-05.md
  - ../04_facility/marranera_medium_scale_design_basis.md
  - ../01_species/lentinula_edodes.md
  - ../01_species/hericium_erinaceus.md
  - ../CURRENT_OPERATIONS.md
  - research_validation_audit_2026-08-29.md
  - colombia_mushroom_market_synthesis_2026-11-03.md
  - factibilidad_shiitake_tenjo_evaluacion_2026-11-03.md
  - genetica_sustratos_shiitake_2026-11-04/informe.md
  - investigacion_vacios_plagas_sustrato_agua_regulacion_2026-12-01.md
status: active
---

# Executive Summary

Registro de decisiones todavía abiertas. La prioridad biológica inmediata es habilitar un primer lote trazable de shiitake. En infraestructura, la prioridad es levantar y comisionar una celda interior representativa antes de replicar una instalación de escala media.

La auditoría de microclima de alta altitud añadió tres límites: no existe una corrección universal de ACH para 2.600 m, la distribución de CO₂ no se resuelve con una regla fija de extracción baja y los parámetros publicados para *Hericium erinaceus* no justifican un umbral universal de 1.000 ppm.

La auditoría documental de pendientes del 2026-08-29 confirmó que SH01–SH06 siguen abiertos por ausencia de ejecución de campo; ver `research_validation_audit_2026-08-29.md` para la matriz de promoción.

# Bloqueadores del lote 1 — Shiitake

| ID | Pregunta | Evidencia requerida | Estado |
|---|---|---|---|
| SH01 | ¿Se recibió spawn viable y trazable de Fungiilab? | Lote, fecha de elaboración, condición y aceptación; cepa no identificada permitida por DEC-019 | Bloqueante hasta recepción y aceptación |
| SH02 | ¿Qué clase térmica e inducción corresponden a la cepa de Fungiilab? | Caracterización durante piloto, DEC-019 acepta identidad desconocida | Alta antes de inducción; no bloquea incubación por sí sola |
| SH03 | ¿La formulación aprobada por DEC-033 funciona con insumos reales? | DOC-0127 seleccionada; humedad, pH, trazabilidad y proceso por verificar | Selección cerrada; validación pendiente |
| SH04 | ¿Cuál es el criterio de madurez antes de inducción? | Ficha de cepa más indicadores visuales documentados | Bloqueante |
| SH05 | ¿Qué ciclo de autoclave funciona con la carga representativa? | Comisionamiento, registro y validación del ciclo | Bloqueante |
| SH06 | ¿Cuál es el perfil real de temperatura/HR de incubación y fructificación en Tenjo? | Serie de sensores con ubicación y calibración registradas | Alta |
| SH07 | ¿Se necesita choque frío o basta la fluctuación natural? | Respuesta de la cepa en piloto instrumentado | Alta |
| SH08 | ¿Qué definición se usará para rendimiento y BE? | Fórmula canónica y masa seca inicial registrada En la literatura de aserrín el denominador varía: El Sebaaly 2024 parece usar la masa húmeda de la bolsa pese a declarar base seca; Rocha 2025 reporta ambas (DOC-0164). | Alta |
| SH09 | ¿Qué relación CO₂–morfología presenta la cepa bajo el caudal real de la cámara? | Serie de CO₂, caudal, posición y fotografías | Alta antes de escalar |
| SH10 | ¿Qué pH real dan 1 % Ca(OH)₂ frente a 1 % CaCO₃ en la mezcla de pellets + salvado, antes y después del autoclave, y cuál coloniza mejor? | pH medido con método registrado; comparación exploratoria 2 + 2 (DOC-0130) Revisión 2026-12-09 (DOC-0165): sigue sin estudio que compare ambas; Furlan 2026 mostró que 1 % de CaCO₃ rindió más que 0 % y 2 %, y Li 2023 probó 1–5 % de Ca(OH)₂ sin reportar pH ni BE. **Revisión 2027-01-02 (verificada en fuentes primarias, `research_notes/.../verificacion_ph_calcio.md`):** (a) **CaCO₃ tiene la mejor evidencia, y a dosis menor que la nuestra.** Royse DJ & Sánchez-Vázquez JE, *Bioresource Technology* 2003;90(2):225–228 (PMID 12895568) ensayó 0 / 0,2 / 0,4 / 0,6 % sobre aserrín de roble: **EB de 62,3 % sin carbonato a 90,6 % con 0,4 %**, con el tamaño de carpóforo moviéndose en sentido inverso (16,8 g sin suplementar frente a 15,1 g a 0,6 %). **El 1 % queda fuera del rango ensayado.** (b) **El Ca(OH)₂ a ~1 % no tiene ningún estudio con respuesta de rendimiento o EB.** Es la enmienda peor respaldada de las tres, y es la que usa la receta v1. (c) **El yeso (CaSO₄) sí está respaldado a 1–3 %**, con mecanismo establecido: precipita el oxalato soluble tóxico y el crecimiento micelial sube 32 % (Li et al. 2022, *Appl Microbiol Biotechnol* 106(7):2677–2688). Así que «el ~1 % no está ensayado» es cierto para el carbonato y **falso para toda enmienda cálcica**. (d) **El pH antes y después del autoclave de una mezcla de pellet + salvado + 1 % Ca(OH)₂ no existe en la literatura accesible** — ni la revisión más completa (Song et al. 2025) lo reporta. Esta parte de SH10 solo la cierra una medición propia. **Dos afirmaciones retiradas por erróneas:** el «óptimo 3,5–4,0 frente a 5,0–6,5 de las guías» se midió en PDA y describe el pH al que el micelio **lleva** el sustrato por autoacidificación, no un pH de formulación, y ningún estudio formula aserrín a ese pH inicial; y el tampón que inhibió el crecimiento fue **citrato-fosfato a 25 mmol/L**, no carbonato. El «5,0–6,5» de las guías no tiene origen rastreable en Penn State ni Cornell. | Alta |
| SH11 | ¿Es el retamo espinoso (*Ulex europaeus*) compatible con shiitake, y en qué proporción de leño? | Análisis N/C del chip leñoso (CERESA/CAR); placa con extracto; microensayo exploratorio (DOC-0129), **aprobado el 2026-12-01** en versión reducida: 2 bolsas de 2 kg de pellets de retamo del propietario, 3 bolsas de 2,0 kg por tratamiento y sustrato agotado retenido en el predio. Requisitos CAR para Tenjo sin confirmar (2026-11-06) | Baja (fuera del piloto); en ejecución cuando se cumplan las condiciones de DOC-0129 §5 |
| SH12 | ¿Siecha, Nutrisetas o Los Fungis entregan spawn en grano estéril o bloques colonizados de *L. edodes* con código de cepa y lote? | Respuesta escrita al cuestionario Q-01 a Q-06 (DOC-0135) | Alta (no bloquea el lote 1) |
| SH13 | ¿Cuál es el precio B2B, el mínimo de pedido y el plazo de cada candidato para 5, 15 y 30 kg de spawn? | Cotización con fecha | Media |
| SH14 | ¿Se puede ampliar o rediseñar el lote de 30 bloques para comparar un segundo proveedor sin perder el control del piloto? | Decisión del propietario sobre tamaño y capacidad del autoclave de 39 L | Media |
| SH15 | ¿Qué requisitos, costo y plazo tiene importar micelio de *L. edodes* al país? | Respuesta de Cuarentena Vegetal del ICA; texto y vigencia de las resoluciones citadas | Baja (solo si fallan los nacionales) |
| SH16 | ¿La luz LED azul tenue (~450–460 nm, ~4 μmol/m²/s) tras la incubación oscura acorta el ciclo o mejora el pardeamiento y el rendimiento con la cepa del proyecto a 10–20 °C? | Luz registrada en batch log desde el lote 1; contraste azul frente a blanco durante pardeamiento, con mismo calendario y flujo de fotones en cepa caracterizada (DOC-0144, DOC-0169, ARK-032) | Media (posterior al lote 1) |
| SH17 | ¿Qué sustitución parcial de aserrín/pellet mantiene la EB y la cosecha vendible en Tenjo? | Comparar con la receta actual en la misma cepa. Registrar C:N, masa seca, kilos vendibles, costo y oleadas. Candidatos: tusa de maíz, bagazo y sauce (DOC-0144, DOC-0169, ARK-033). | Baja (fuera del piloto) |
| SH18 | ¿Qué C y N tienen el pellet del piloto y los aserríes candidatos, medidos en el lote que se usará? | C por combustión o CHNS y N por Kjeldahl o CHNS, en base seca, con ceniza; sin esto el C:N de mezcla es una estimación (DOC-0163) | Media (antes de fijar C:N) |
| SH20 | ¿Qué masa fresca por bloque se espera del lote 1, y de dónde sale? | **Actualización 2026-12-31:** `KPI.yieldPerBlock` pasó de 800 g a **440 g**, derivado como BE_objetivo × masa seca del bloque (0,55 × 800 g) según la propuesta que ya figuraba en `../02_substrates/substrate_library.md` y en `corroboracion_2026-10/djamor_ganoderma_kpi.md`. Motivo: la [ficha del lote 1](../06_operations/ficha_piloto_shiitake_30_bolsas_v1.md) fija 24 kg de materia seca para 30 bolsas, o sea 800 g secos por bloque de 2,0 kg al 60 % de humedad, de modo que los 800 g frescos equivalían a **EB = 100,0 % exacto** — por encima del máximo revisado por pares localizado (74,1 %) y al doble del promedio de cinco granjas comerciales medido por Cornell (399 g en bloque de 2,27 kg, rango 299–617 g). Los 440 g heredan de `beTarget` su condición de setpoint dentro de la banda documentada 40–70 %: son trazables, no medidos, y **SH20 sigue abierta** porque se cierra midiendo. Estado anterior: Setas OS fijaba `KPI.yieldPerBlock` en 800 g por bloque y la KB no documentaba cifra equivalente: `../06_operations/production_schedule.md` dice que no se establece todavía una proyección de rendimiento, y el propio código rotula el valor como setpuesto no validado. Con 30 bloques la expectativa implícita es 24 kg. Anclaje localizado: Park et al. 2018 (paper_043) reportan 3–446 g por 2 kg de medio en 26 cepas silvestres sobre aserrín, con las tres mejores entre 421 y 446 g, de modo que 800 g por bloque de 2,0 kg sería casi el doble de la mejor de ellas (cepas silvestres, base de masa sin especificar; ver `limites_termicos_micelio_shiitake_2026-12-24.md`). Se resuelve midiendo el lote 1, no eligiendo un número (ver `intake/app_kb_parameter_discrepancies_2026-09-28.md`) | Media; no bloquea la inoculación |
| SH19 | ¿Cómo se reparte la BE entre oleadas en Tenjo? | Masa fresca por oleada y masa seca inicial por bolsa del piloto; el reparto publicado va de 46 % a 80 % del total de 2 oleadas según sustrato (DOC-0163; en un estudio cuya BE parece calculada sobre masa húmeda) y de 19 % a 69 % del total de 3 según cepa (DOC-0164) | Media |
| SH21 | ¿A partir de qué nivel de salvado la suplementación deja de pagar por aumento de contaminación? | **No existe ningún estudio Tier 1 que mida contaminación frente a nivel de suplementación** (investigación del 2026-12-31). El umbral habitual de «20–25 %» circula en material comercial sin datos. El único ensayo con curva completa sobre aserrín (Moonmoon et al. 2011, 7 niveles de 10 a 40 %) sitúa el **máximo de rendimiento en 25 %** con meseta de 20 a 30 %, de modo que el 20 % de la receta v1 **no es un óptimo de rendimiento sino una decisión de riesgo declarada**. Se resuelve midiendo contaminación por nivel en el propio predio, no eligiendo un techo. **Precedencia:** a 74 kPa el ciclo de autoclave es la variable que gobierna ese riesgo, así que SH05 va antes (ver nota abajo) | Media; no bloquea el lote 1, que ya está al 20 % |

**SH05 precede a SH21, y conviene que conste.** A 2.600 m (~74 kPa) una autoclave a 15 psi manométricos no alcanza la temperatura de saturación que alcanzaría al nivel del mar. Como la suplementación actúa sobre el rendimiento a través del riesgo de contaminación, y ese riesgo depende de si el ciclo realmente esteriliza, **medir la temperatura en el núcleo del bloque precede lógicamente a decidir el nivel de salvado**. Sin ese dato, un resultado malo con suplementación alta no distingue «demasiado salvado» de «esterilización insuficiente», y se corregiría la variable equivocada. Ninguna de las fuentes revisadas cubre este punto: es una consecuencia de la altitud del predio.

**SH02, SH04, SH07 y SH08.** La [revisión de clases térmicas e inducción](clases_termicas_induccion_shiitake_2026-12-25.md) documenta la latencia en bloques sometidos a remojo frío, el ensayo de golpe en troncos y un diseño consultivo para medir madurez, primordios, cosecha y BE. SH02, SH04 y SH07 siguen pendientes de medición local. Se conserva la definición de BE de SH08.

## Evidencia consultiva para SH01–SH04/SH07/SH08 — 2026-11-05

Véase `genetica_sustratos_shiitake_2026-11-04/informe.md` (DOC-0140), especialmente §§4–6, y su bibliografía. Mantener abiertas las validaciones de campo: DEC-019 permite identidad desconocida para lote 1, sin eliminar lote/recepción; una comparación de proveedores con genética y matriz diferentes estima material comercial, no genética pura. SH08 cuenta con la aclaración documental de Cenicafé sobre bolsas productivas frente a todas las sembradas, pero la definición que empleará el proyecto todavía requiere aprobación y masa seca registrada. Los tamaños de ensayo y criterios de retención del informe son propuestas, no liberaciones.

# Alta altitud y balance gaseoso

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| ALT01 | ¿Cuál es la presión barométrica real de la finca y su variación diaria/estacional? | Sensor barométrico verificado o estación cercana con localizador | Alta |
| ALT02 | ¿Qué presión o altitud está configurada en cada SCD30? | Inventario de firmware, configuración y fecha | Alta |
| ALT03 | ¿Cuál es el caudal volumétrico efectivo con ductos, filtros y compuertas instalados? | Medición de caudal y presión estática | Bloqueante para expresar ACH |
| ALT04 | ¿Cuánto CO₂ generan los bloques por kg, especie y fase? | Ensayo con masa conocida y balance de concentración | Alta |
| ALT05 | ¿La corrección teórica de caudal por presión describe la respuesta real de la celda? | Comparación entre cálculo, caudal y recuperación de CO₂ | Alta |
| ALT06 | ¿Existen gradientes de CO₂ entre niveles, racks y esquinas? | Mapeo simultáneo o rotación controlada de sensores | Alta |
| ALT07 | ¿La menor presión parcial de O₂ afecta crecimiento o morfología bajo las condiciones del proyecto? | Diseño comparativo o evidencia primaria directamente comparable | Investigación; no asumir |
| ALT08 | ¿El hongo responde a la concentración de CO₂ en ppm (fracción volumétrica) o a su presión parcial? | Un umbral publicado como «<1.000 ppm» se midió casi siempre a ~101 kPa. A 74 kPa esos 1.000 ppm son ~26 % menos CO₂ por litro de aire, así que **ppm y presión parcial son dos setpoints distintos y no se puede honrar a ambos**. La física favorece la presión parcial (ley de Henry: lo que se disuelve en la película acuosa del carpóforo depende de la presión parcial), pero **no se localizó ningún estudio de fructificación que varíe la presión total**, así que la pregunta es experimentalmente abierta. Evidencia que la cerraría: comparación morfológica a igual ppm y distinta presión, que nadie ha publicado. Ver la investigación del 2026-12-31 (`research_notes/Mejoras cultivo y herramientas digitales/ambiente_fae_altitud.md` §§1–3) | **Alta — decide cómo se interpreta todo umbral de CO₂ del proyecto** |
| ALT09 | ¿Con ASC desactivado, qué referencia se usa para la recalibración forzada (FRC) de los SCD30? | Desactivar el ASC es correcto (la cámara nunca ve ~400 ppm sostenido), pero la hoja de datos condiciona su deriva especificada de ±50 ppm a «ASC ... **or FRC ... applied**»: sin ninguno de los dos, **estas unidades no tienen especificación de deriva vigente**. La nota de calibración pide referencia de 400–2000 ppm y 2 min de operación continua previa. Falta decidir de dónde sale esa referencia en Tenjo; sacar el sensor al exterior suponiendo 400 ppm exactos no es trazable, como ya advirtió la auditoría del 2026-11-04 | Media; no bloquea el lote 1, pero sí cualquier afirmación de exactitud sostenida |

La estimación de atmósfera estándar a 2.600 m produce una relación volumétrica cercana a 1,37 frente a nivel del mar a igual temperatura y transporte molar. No se cierra ALT05 aplicando ese factor a una tabla externa; requiere carga y caudal medidos.

**Trampa del doble factor (ALT02, ALT08).** Compensar el sensor y convertir el setpoint son **dos decisiones que hay que tomar juntas**, porque sus errores se componen o se cancelan. Un MH-Z19C sin compensar sub-lee en torno a 1,37×; si además su lectura se interpreta como ppm sin convertir el umbral, los dos errores **se cancelan** y el resultado parece correcto por razones equivocadas. Si se compensa el sensor pero no se ajusta el umbral, la cámara opera a ~73 % del estímulo que la literatura describe. El estado verificado el 2027-01-02 es que `cloudlab_esp32.yaml` compensa el SCD30 en el propio sensor (`altitude_compensation: 2600m`) y marca el dato como ya compensado para que el puente de la app no corrija otra vez; el factor 1,369 **solo** se ha propuesto para el MH-Z19C y sigue sin verificar para esa unidad. Cualquier convención que se adopte debe quedar escrita junto al dato, no implícita en el firmware.

# Hericium erinaceus — piloto futuro

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| HE01 | ¿Qué cepa, lote y procedencia tendrá el spawn de *H. erinaceus*? | Ficha y trazabilidad de proveedor | Bloqueante para piloto |
| HE02 | ¿Qué temperatura recomienda la cepa para incubación, inducción y fructificación? | Documentación de cepa y piloto a bandas definidas | Alta |
| HE03 | ¿Qué curva CO₂–morfología se observa en la celda de Tenjo? | Fotografías normalizadas, serie CO₂ y comparación controlada | Alta antes de escala |
| HE04 | ¿Qué velocidad de aire junto al carpóforo evita zonas estancadas sin desecar? | Anemometría, pérdida de masa y morfología | Alta |
| HE05 | ¿Qué rango de HR evita desecación y agua libre bajo esa velocidad de aire? | T/HR, superficie, condensación y peso | Alta |
| HE06 | ¿Qué formulación regional produce BE repetible y contaminación aceptable? | Ensayo con control, base seca y réplicas | Media |
| HE07 | ¿La sustitución parcial de madera con paja, cascarilla o residuos locales es viable? | Piloto comparativo y análisis de proceso | Media |
| HE08 | ¿Qué vida útil real se logra a 4–5°C con el empaque y transporte disponibles? | Ensayo de calidad y microbiología | Alta antes de venta |
| HE09 | ¿Tolera *H. erinaceus* el retamo espinoso (*Ulex europaeus*), rico en fenólicos? Sin evidencia publicada; riesgo juzgado mayor que en shiitake (DOC-0129, 2026-11-06) | Placa con decocción de retamo 0/1/5/10 %; bolsas solo si la placa no inhibe y SH11 T1/T2 salen limpios | Baja (fuera del piloto) |

No usar `<1.000 ppm`, `18–22°C`, `14–21 días`, `2–3 flushes` o una BE esperada como especificación hasta resolver HE01–HE05 con la cepa adquirida.

# Marranera — base física y capacidad

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| M01 | ¿Cuáles son dimensiones, materiales, espesores y patologías as-built? | Levantamiento métrico, fotografías y mapa de materiales | Bloqueante para obra |
| M02 | ¿Qué comportamiento térmico e higrométrico tiene la marranera vacía? | Mínimo dos semanas de T/HR multipunto; exterior, bajo cubierta, piso y techo | Alta |
| M03 | ¿Dónde y cuándo aparece condensación? | Temperaturas superficiales, punto de rocío y registro en amanecer/lluvia | Alta |
| M04 | ¿Qué nivel de infiltración producen cubierta, puertas y penetraciones? | Prueba de humo y, si es viable, prueba cuantitativa de estanqueidad | Alta |
| M05 | ¿Qué carga soportan cubierta, placa y estructuras existentes? | Evaluación estructural y estado de corrosión | Bloqueante para equipos/recintos |
| M06 | ¿Cuál es la capacidad semanal objetivo a 1, 3 y 5 años? | Modelo de demanda, masa y mano de obra | Bloqueante para dimensionar salas |
| M07 | ¿Cuántos lotes y etapas coexistirán? | Cronograma por especie/cepa y duración real | Alta |
| M08 | ¿Qué área debe reservarse para contingencia y celda fuera de servicio? | Modelo de continuidad operacional | Media |

# Envolvente y celdas interiores

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| E01 | ¿Qué solución de panel, juntas y puertas resiste alta HR y limpieza? | Fichas técnicas, muestra y prueba de lavado/sellado | Alta |
| E02 | ¿Dónde debe ubicarse la barrera de aire/vapor? | Cálculo higrotérmico para Tenjo y condiciones interiores | Alta |
| E03 | ¿Qué aislamiento minimiza costo total sin perder volumen útil? | Comparación térmica, sanitaria, de incendio y mantenimiento | Alta |
| E04 | ¿La marranera funciona como amortiguador suficiente para reducir especificación de celdas? | Medición exterior/bajo cubierta/dentro de prototipo | Media |
| E05 | ¿Qué dimensión de celda es replicable y limpiable con la mano de obra disponible? | Prototipo a escala real y recorrido de operación | Alta |

# Carga térmica y energía

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| T01 | ¿Cuál es la carga por transmisión de cada celda? | U-values verificados, áreas y temperaturas de diseño | Alta |
| T02 | ¿Cuál es la carga de infiltración y ventilación real? | Caudales medidos y condiciones exterior/interior | Alta |
| T03 | ¿Cuánto calor producen bolsas locales por kg y etapa? | Ensayo con carga representativa y sensores internos | Alta |
| T04 | ¿Qué equipos y personas aportan carga sensible/latente? | Inventario de potencia y horario | Media |
| T05 | ¿Qué horas permiten ventilación directa para enfriamiento gratuito? | Serie exterior/interior, CO₂, HR y punto de rocío | Alta |
| T06 | ¿Cuándo conviene recuperación de calor? | Modelo y ensayo comparativo de energía | Media |
| T07 | ¿Qué nivel de fuga o transferencia cruzada tiene el recuperador? | Prueba de estanqueidad y partículas/esporas | Bloqueante para retorno energético |
| T08 | ¿Se justifica geotermia o intercambio con agua? | Perfil térmico de suelo/agua, geotecnia, higiene y retorno económico | Baja/Fase 2 |
| T09 | ¿Qué actuadores deben ser inverter o modulantes? | Curvas de carga y costo de ciclo de vida | Media |

# Aire, racks y uniformidad

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| AER01 | ¿Qué geometría de rack permite acceso, limpieza y circulación? | Mock-up y prueba de operación | Alta |
| AER02 | ¿Dónde se ubican impulsión y retorno para evitar cortocircuito? | Humo, anemometría y mapa multipunto | Alta |
| AER03 | ¿Qué velocidad de aire acepta la cepa junto al producto? | Piloto con morfología y pérdida de agua | Alta antes de réplica |
| AER04 | ¿La inversión periódica del flujo mejora uniformidad? | Comparación A/B en celda instrumentada | Media |
| AER05 | ¿Cuántos sensores representan el campo después de caracterizarlo? | Campaña inicial densa y análisis de redundancia | Media |
| AER06 | ¿Qué caudal y filtración mantienen el laboratorio protegido? | Medición de presión, partículas y operación de puertas | Alta |
| AER07 | ¿Dónde descargar aire de fructificación para evitar reingreso? | Estudio de vientos, tomas y rutas de personas | Alta |
| AER08 | ¿Una impulsión superior difusa y retorno bajo mejora la distribución sin secar producto? | Comparación física con configuración alternativa | Hipótesis alta |
| AER09 | ¿El sensor de control representa la zona del producto y no el chorro o retorno? | Comparación simultánea entre sensor de control y referencias | Alta |

# Agua, drenaje y limpieza

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| W01 | ¿Calidad microbiológica y fisicoquímica del agua? | Análisis de laboratorio | Alta |
| W02 | ¿Caudal, presión y reserva disponibles? | Prueba y plano hidráulico | Alta |
| W03 | ¿Qué pendientes reales tiene la placa? | Levantamiento altimétrico | Alta |
| W04 | ¿Dónde descargan aguas de limpieza, proceso y condensado? | Plano sanitario y consulta normativa | Alta |
| W05 | ¿Cómo se limpian sifones y registros sin cruzar zonas limpias? | Detalle de drenaje y simulación de mantenimiento | Media |
| W06 | ¿Qué zonas deben permanecer secas y sin drenaje abierto? | Matriz de higiene y proceso | Alta |

# Seguridad ocupacional, esporas y plagas

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| S01 | ¿Qué concentración de bioaerosoles aparece en fructificación y cosecha? | Evaluación ocupacional o muestreo especializado | Alta antes de escala |
| S02 | ¿Qué estrategia de cosecha limita esporulación excesiva? | Criterio de calidad y observación por cepa | Alta |
| S03 | ¿Qué respirador y protocolo requiere cada tarea? | Evaluación de riesgo y ajuste con profesional SST | Alta |
| S04 | ¿Qué limpieza evita aerosolizar residuos? | Ensayo de procedimiento y verificación | Alta |
| S05 | ¿Qué insectos ingresan y por dónde? | Monitoreo de trampas y mapa de penetraciones | Media |
| S06 | ¿Qué malla controla la plaga sin impedir el caudal? | Identificación de plaga y curva de caída de presión | Media |
| S07 | ¿Dónde ubicar esclusas y puertas de cierre automático? | Flujo de personas/materiales y prueba de humo | Alta |

# Regulación y diseño higiénico

| ID | Pregunta | Evidencia requerida | Prioridad |
|---|---|---|---|
| R01 | ¿Qué alcance de la Resolución 2674 aplica al producto fresco y a procesos futuros? | Consulta vigente con INVIMA/asesoría sanitaria | Alta |
| R02 | ¿Qué requisitos locales aplican a vertimientos, agua, obra y energía? | Consulta municipal y autoridades competentes | Alta |
| R03 | ¿Qué separación requiere cosecha/empaque frente a producción primaria? | Revisión normativa y flujo de producto | Alta |
| R04 | ¿Qué requisitos adicionales aplican a deshidratación, polvo o extractos? | Revisión regulatoria específica antes de diseñar | Media/Fase futura |
| R05 | ¿Qué documentos prueban origen legal de cada residuo forestal? | Factura, especie, proveedor, movilización y autoridad aplicable | Alta antes de compra |

# Infraestructura y control del piloto actual

| ID | Pregunta | Prioridad | Estado |
|---|---|---|---|
| I01 | ¿Cuál es modelo, capacidad nominal y estado de placa del autoclave en sitio? | Alta | Verificación física pendiente |
| I02 | ¿Capacidad eléctrica y protecciones soportan autoclave, cámara y automatización? | Alta | Verificación técnica pendiente |
| I03 | ¿Dónde se ubicarán sensores de referencia y cómo se hará la comprobación cruzada? | Alta | Diseño pendiente |
| I04 | ¿Qué pin GPIO corresponde al relay del ESP32 ACEIRMC específico? | Media | Verificar con ficha y multímetro |
| I05 | ¿Se requiere sensor de fuga de agua cerca de electrónica? | Media | Evaluación de riesgo |
| I06 | ¿CLOUDLAB y/o Martha Tent serán cámaras separadas para incubación y fructificación? | Media | Decisión de layout |
| I07 | ¿Se añadirá presión barométrica local al registro ambiental y a la compensación del SCD30? | Alta | Diseño pendiente |
| I08 | ¿La CLOUDLAB 844 exige calefacción con FAE y carga representativas, y qué HR alcanza la admisión? | Alta antes de cotizar | Serie nocturna T/HR, caudal y déficit térmico pendientes. Si procede, confirmar revisión, admisión y protecciones eléctricas del modelo con fabricante y electricista (DOC-0150). |
| I09 | ¿Qué montaje de luz cubre los bloques en cada nivel con humedad y sombras reales? | Media antes del ensayo | Verificar tira existente y aptitud del conjunto para humedad, mapa de lux bajo carga y respuesta de la cepa (DOC-0150). |
| I10 | ¿Cómo responden el 69 Pro, el H4 y el humidificador ante corte de red/energía, y cómo se comporta la sonda a HR alta? | Alta antes de automatizar | Identificar las dos unidades reportadas y comisionar en banco según las pruebas 1–6 de DEC-025 (aprobada el 2026-12-01; DOC-0156) y DOC-0150. Al comisionar, anotar aquí la fecha y el vencimiento de la revisión a 60 días. |

El autoclave está físicamente en el sitio, pero no ha sido comisionado ni validado. La tarea correcta es identificar y validar el equipo existente.

# Abastecimiento y mercado

| ID | Pregunta | Prioridad | Estado |
|---|---|---|---|
| AB01 | ¿Disponibilidad, precio y trazabilidad de spawn shiitake en Colombia? | Alta | Contactar proveedores |
| AB02 | ¿Disponibilidad, especie, origen legal y especificación de aserrín de madera dura? | Alta | Cotizar, documentar y muestrear |
| AB03 | ¿Disponibilidad de bolsas PP aptas para el ciclo validado? | Alta | Cotizar y verificar especificación |
| AB04 | ¿Qué lote, especificación y frecuencia de shiitake aceptan compradores alcanzables? | Media | Menús identificados en la síntesis 2026-11-03; cantidades y recompra siguen sin verificar |
| AB05 | ¿Cadena fría disponible y vida útil real por especie y empaque? | Alta | Diseño consultivo DOC-0136 §§3–4: temperatura del producto bajo carga, calidad y plan microbiológico profesional separados; ensayo local pendiente |
| AB06 | ¿Costo por kg de cada celda y etapa a escala media? | Alta antes de réplica | Modelo después del piloto |
| AB07 | ¿Qué aserraderos/carpinterías entregan residuo sin MDF, pinturas, preservantes o mezcla desconocida? | Alta | Auditoría de proveedor y muestra |
| AB08 | ¿El bagazo cervecero puede recibirse con humedad y estabilidad compatibles con el proceso? | Media | Caracterización, logística y piloto |
| AB09 | ¿La cascarilla de arroz disponible es limpia, homogénea y útil como aireante? | Media | Muestra y ensayo de bloque |
| AB10 | ¿El pélet de «acacia» comercial (Mandra, Mercado Libre) es *Acacia mangium* pura de fuste, sin corteza ni arrastre, y es compatible con shiitake? | Alta | Confirmación escrita del proveedor. Revisión del 2026-11-07 (`../../docs/research/acacia_nogal_shiitake_research_2026-11-07.md`): sigue sin evidencia publicada de *L. edodes* en *A. mangium*; solo *Pleurotus*. Microensayo con control de madera probada y sustitución 0/30/50/100 % tras la ficha del fabricante |
| AB11 | ¿*Acacia decurrens* (acacia sabanera) sirve para shiitake, o sus taninos de corteza la descartan? | Media | Conflicto entre `deep_research_synthesis_2026.md` y DOC-0130; requiere ensayo. La literatura no lo resuelve (2026-11-07): sin datos de shiitake en *A. decurrens*, *A. melanoxylon* ni *A. mearnsii*; los 30–40 % de taninos son de corteza y no hay cifras para leño descortezado. Solo ensayar leño descortezado e identificado (se confunde con *A. mearnsii*) |
| AB12 | ¿Qué precio neto, costos de entrega, rechazo y recompra permiten cumplir DEC-020? | Alta antes de oferta | Cotizaciones fechadas e historial pagado; listados públicos no resuelven el margen |
| AB13 | ¿Qué prospectos del reporte de factibilidad compran shiitake fresco, en qué plato, a qué precio neto y plazo? | Alta antes de comprometer volumen | Entrevista fechada y soporte; lista externa sin contactos/ventas confirmados (DOC-0133 F05/F06) |
| AB14 | ¿Costo y rendimiento vendible de bloque precolonizado frente al microlote interno? | Media, alternativa | Cotización puesta en Tenjo, trazabilidad, prueba propia y ficha de economics.md (DOC-0133 F07) |
| AB15 | ¿Tarifa efectiva y kWh por etapa/kg vendible del módulo real? | Alta antes de presupuestar escala | Factura, medidor y asignación trazable; 20–24 kWh/día externos no verificados (DOC-0133 F03) |
| AB16 | ¿Trámite sanitario/ICA por actividad y destino, y condiciones de agua/descarga del predio? | Alta antes de comercializar | Respuesta oficial/radicado y conexión real; Res. ICA 115708 no aplica a vegetales (DOC-0133 F02) |
| AB17 | ¿Qué actividad de agua (aw) y humedad final alcanza un jerky flexible de melena o shiitake hecho en la finca, y qué vida útil sostiene sin refrigeración? | Baja (fuera de DEC-022) | Medición de aw por lote y ensayo de almacenamiento; sin ella, solo refrigerado 1–2 semanas (DOC-0138) |
| AB18 | ¿Qué ruta INVIMA y qué rotulado aplican a un snack de setas marinado y deshidratado? | Baja hasta abrir la opción C de DEC-022 | Consulta oficial; no hereda la excepción del fresco entero ni la ruta del deshidratado de un solo ingrediente |
| AB19 | ¿El protocolo de jerky de *P. ostreatus* transfiere a *P. eryngii* (tallo denso) y en qué grosor y tiempo? | Baja | Prueba culinaria propia; DOC-0138 no cubre eryngii |
| AB20 | ¿Sirve el aserrín de «nogal» para shiitake: *Cordia alliodora* (nogal cafetero) o *Juglans* (*J. neotropica*), con juglona y extractivos antifúngicos? | Baja | Sin ensayos publicados con *L. edodes* (2026-11-07, `../../docs/research/acacia_nogal_shiitake_research_2026-11-07.md`). Extensión de EE. UU. advierte contra nogal en troncos sin datos; un pariente de *Cordia* tiene duramen antifúngico. Placa con albura y duramen por separado al 0/5/10/25 %; bolsas ≤20–30 % solo si no inhibe |

Los municipios mencionados en investigación externa son zonas de prospección, no un mapa confirmado de proveedores. Para AB04/AB12 y el contexto de R01/R04, ver `09_research/colombia_mushroom_market_synthesis_2026-11-03.md`; sus listados y lectura normativa no cierran esas preguntas ni verifican un registro sanitario individual.

La evaluación `09_research/factibilidad_shiitake_tenjo_evaluacion_2026-11-03.md` sustenta AB13–AB16; el reporte externo no convierte prospectos en compradores ni autoriza cifras operativas.

# Investigación futura — Pleurotus djamor

| ID | Pregunta | Estado |
|---|---|---|
| PD01 | ¿Qué cepa comercial trazable está disponible en Colombia? | Pendiente; no bloquea el lote 1 |
| PD02 | ¿Qué formulación local ofrece mejor rendimiento y menor contaminación? | Requiere piloto comparativo |
| PD03 | ¿Qué curva CO₂–morfología se observa con el caudal real de la cámara? | Literatura insuficiente/conflictiva |
| PD04 | ¿Cuál es la vida útil en la cadena fría disponible? | Requiere prueba local |
| PD05 | ¿Cómo afecta la altitud de 2.600 m a colonización y fructificación? | No se identificó estudio directamente comparable |
| PD06 | ¿Existe una vía segura para valorizar sustrato agotado? | Separar de producción alimentaria y analizar riesgos |

# Otras especies y líneas futuras

| ID | Pregunta | Prioridad |
|---|---|---|
| F01 | ¿Condiciones y costo de calefacción para *G. lucidum*? | Baja, Fase 3 |
| F02 | ¿Viabilidad regulatoria de productos funcionales o medicinales? | Media antes de cualquier claim |
| F03 | ¿Capacidad real de Home Assistant/ESP32 bajo la arquitectura final? | Baja; validar en campo |
| F04 | ¿Cuándo existe suficiente información para control predictivo MPC/PINN? | Después de varios ciclos estables |
| F05 | ¿Qué especie es la «Orellana Blanca» del catálogo de la aplicación? «*Pleurotus florida*» Eger figura como sinónimo de *P. pulmonarius* en el backbone de GBIF (clave 7664784, 2026-12-22), no como especie aceptada, y la KB no tiene ficha para esa entrada. Sus rangos (C:N 25–45, N 1,0–2,0, pH 6,0–7,0, EB 80–120) son heredados y distintos de los de gris sin fuente que los separe | Media antes de formular para blanca; exige identificar la cepa, no releer catálogos |
| F06 | ¿Cuál es el pH de sustrato de *P. djamor*? La ficha solo trae el 7,0 del medio de cultivo madre (PDA/MEA, guide_002); el 5,5–6,5 de la aplicación no tiene fuente en la KB | Baja mientras djamor siga siendo especie futura |
| F07 | ¿Qué eficiencia biológica cabe esperar de *H. erinaceus* en Tenjo? La ficha niega los rangos universales de BE (`../01_species/hericium_erinaceus.md`:156); el 50–160 de la aplicación es heredado y la contradice | Media antes de prometer rendimiento de melena |
| F08 | ¿Enoki (*Flammulina velutipes*) y nameko (*Pholiota nameko*) siguen siendo líneas exploratorias? `multispecies_source_map_2026-08-03.md`:38,52 las clasifica como biblioteca exploratoria sin plan de producción, y no tienen ficha, cepa ni mercado; la aplicación sí les asigna rangos completos | Baja; decidir si se retiran del catálogo o se marcan como exploratorias |
| F09 | ~~¿Cómo se asignan los `document_id` para que dos ramas simultáneas no colisionen?~~ **Resuelta el 2026-12-24 (DEC-036):** cada rama reserva un bloque en `00_project/id_blocks.yaml` con `scripts/quality/reserve_id_block.py` antes de escribir, y `check_repository.py` rechaza cualquier id desde DOC-0180 que caiga fuera de un bloque. Queda el caso de dos ramas que reservan el mismo bloque partiendo del mismo commit, que da conflicto de texto en el registro y se resuelve moviendo una reserva, no renumerando documentos | Cerrada |

# Método de resolución

1. **Dato de campo:** medir con instrumentos identificados y registrar contexto.
2. **Investigación:** localizar fuente primaria o documentación institucional.
3. **Piloto controlado:** cambiar una variable principal y usar réplicas cuando sea viable.
4. **Consulta externa:** proveedor, INVIMA, autoridad ambiental, técnico eléctrico, SST, sanitario o estructural.
5. **Decisión documentada:** transferir el resultado al documento canónico y al changelog; no cerrar una pregunta por consenso informal.

# Criterio de cierre

Una pregunta se cierra únicamente cuando existe:

- evidencia o medición adjunta;
- responsable y fecha;
- definición de la decisión;
- actualización del documento afectado;
- identificación de cualquier límite de extrapolación.


## Evidencia consultiva añadida — 2026-11-04

`09_research/calidad_poscosecha_economia_shiitake_2026-11-04.md` desarrolla AB05 (frío/vida útil), AB06 (ocupación y costo por etapa) y AB12 (kg vendidos, contribución, recompra y caja). Incluye diseño de simulacro de trazabilidad/retiro y diez escenarios económicos ilustrativos; no cierra estas preguntas. Sus conflictos documentales de umbrales requieren decisión humana. Para seco gobierna DEC-022: no ensayar antes de tres ciclos cerrados ni activar producto sin sus cuatro condiciones.

## Evidencia consultiva añadida — 2026-11-05

`09_research/jerky_setas_procesamiento_2026-11-05.md` (DOC-0138) sintetiza un informe externo sobre jerky de shiitake, melena de león y orellana: variables de proceso, rangos culinarios Tier 3, conservación conservadora (refrigerado 1–2 semanas) y diagnóstico de fallas. Abre AB17–AB19; no cierra preguntas ni modifica DEC-022.

## Evidencia consultiva añadida — 2026-11-08

`09_research/tendencias_cultivo_shiitake_2026-11-08.md` (DOC-0144) abre SH16 (luz) y SH17 (sustitución por tusa/bagazo). Aporta evidencia indirecta a SH02/SH07 (la cepa domina la BE), SH05 (pasteurización sin validar en rendimiento; mantener 121 °C) y SH08 (otro caso de BE declarada en base seca y calculada en base húmeda). No cierra preguntas.

## Criterios de calidad por cosecha — 2026-11-16

Setas OS ya captura peso por grado (primera/segunda/descarte), firmeza ordinal 1–5 y defectos de campo por cosecha, marcados `provisional_unversioned`. Fuente: `docs/superpowers/specs/2026-11-14-harvest-quality-design.md` (sección "Criterios por especie que faltan"). Estas preguntas siguen abiertas y no cierran ningún umbral:

| ID | Pregunta | Evidencia requerida | Estado |
|---|---|---|---|
| CQ01 | ¿Qué diámetro de píleo y masa unitaria separan primera, segunda y descarte para *L. edodes* (especie activa) y luego *P. ostreatus*, *P. djamor*, *P. eryngii*? *H. erinaceus* no tiene píleo (usa `bounding_*_mm`, `compactness_index`, `spine_length_mm`); *G. lucidum* no figura en `phenotype_dictionary_v0.1.md` | Especificación acordada con compradores y unidad de muestreo (individuo o distribución, `size_uniformity_cv`, `fruit_count`) | Abierta |
| CQ02 | ¿Qué método y escala de firmeza se usa por especie, y a qué corresponde 1/3/5 fuera del tacto? | Método repetible (`firmness_proxy` exige registrar el método); `calidad_poscosecha_economia_shiitake_2026-11-04.md` pide no imponer diámetro sin evidencia comercial | Abierta |
| CQ03 | ¿Qué referencia de color (`cap_color_Lab` o anclas fotográficas) se adopta? Diferido en Setas OS | Calibración por especie | Abierta |
| CQ04 | Definición operativa de esporulación, estípite alargado y borde enrollado perdido (campos canónicos cercanos: `edge_dryness_score`, `edge_damage_fraction`, `cap_curvature_score`) | Anclas fotográficas y acuerdo de observadores | Abierta |
| CQ05 | Longitud de corte de pie acordada con el comprador | Especificación del comprador | Abierta |
| CQ06 | Equivalencia entre primera/segunda y Premium/Estándar provisional de `06_operations/quality_control.md` | Decisión humana | Abierta |
| CQ07 | Contradicción documental sobre Grade A | DEC-028 eliminó el 80 % del CANON; propietario confirma 2026-12-01 que no corresponde perseguir esa cuota | Cerrada como contradicción; no hay umbral aprobado |

Hasta cerrar CQ01–CQ06 y acordar criterios comerciales, no comparar grados entre especies. CQ07 conserva el ID histórico, sin cuota de grado A.

Verificación 2026-11-17 (CQ01–CQ07): dos búsquedas independientes confirman que **ninguna de las siete preguntas queda cerrada**. El acceso a los textos completos falló (EUR-Lex, UNECE, FAO, PMC, doi.org: sin resolución de nombres; MDPI: 403 del proxy), así que todo lo siguiente proviene de fragmentos de búsqueda y es **unverified**; sirve como pista de lectura, no como evidencia.

- CQ01/CQ05/CQ06/CQ07: UNECE FFV-24 y la norma UE de setas cultivadas calibran por diámetro de sombrero y definen clases Extra/I/II (tres, frente a las dos de Setas), probablemente solo para *Agaricus*. No se halló norma para *Lentinula* ni *Pleurotus* ni una definición de "Grade A". Pistas por leer: UNECE FFV-24, Reg. (CE) 1863/2004 y su sucesor vigente, Codex CXS 38-1981, clases de diámetro ASEAN para ostra y shiitake, grados de tamaño de *Hericium* en un estudio de visión artificial.
- CQ02: hay métodos instrumentales (penetración/compresión con analizador de textura) y un antecedente de escala 1–5 por tacto del cosechador anclada a un analizador de textura (Tier 3, patente). No se halló validación revisada por pares de una escala por presión del dedo ni valores por especie. Riesgo anotado: "muy firme" puede confundirse con inmaduro; registrar la madurez aparte.
- CQ03: método L*a*b* (colorímetro, tono, índice de pardeamiento); sin tabla de referencia por especie ni anclas fotográficas.
- CQ04: la mancha bacteriana tiene una escala 0–5 publicada; esporulación y borde enrollado perdido no tienen definición ni escala citable (el borde curvado aparece como marcador de madurez, no como defecto); estípite alargado asociado a CO₂ se vio en *Flammulina*, no en *Pleurotus*.
- Siguen requiriendo acuerdo con comprador o validación local: unidad de muestreo y n por cosecha, longitud de pie, clases y umbral de Grade A.

Para cerrar la verificación hay que permitir esos hosts en la red de la sesión y leer los textos primarios.

## Evidencia consultiva añadida — 2026-11-28

`09_research/auditoria_kb_y_vacios_2026-11-28.md` (DOC-0151) aporta evidencia a ALT04, ALT07, CQ01 y CQ04 sin cerrarlas:

- **ALT04:** serie de laboratorio Tier 1 (Jomura et al. 2020, roble + salvado, 25 °C, placa): 73 → 520 → 550 (día 29) → 72 mg CO₂ kg⁻¹ h⁻¹ (día 49); ≈ 1,5 W/kg seco en el pico por cálculo con RQ = 1. Prior para dimensionar el ensayo M4, no parámetro de control.
- **ALT07:** a 2.600 m la pO₂ es ≈ 15,5 kPa (−27 %); el CO₂ medido dentro de bolsas de shiitake (3,8–6,0 %) indica que el intercambio del filtro domina sobre la altitud. Propuesta: bajar a prioridad Media y resolver con CO₂/O₂ de cabeza de bolsa en el lote 1.
- **CQ01/CQ04:** confirmado que UNECE FFV-24 es solo *Agaricus*; existe la norma china NY/T 1061-2006 para shiitake fresco y seco (grados extra/primera/segunda; calibres S/M/L por diámetro; apertura 开伞度 en escala 0–10). Tablas numéricas pendientes de lectura del PDF oficial.

## Evidencia consultiva añadida — 2026-12-01 (plagas, sustrato agotado, agua, venta en fresco)

`09_research/investigacion_vacios_plagas_sustrato_agua_regulacion_2026-12-01.md` (DOC-0160) aporta evidencia a S05, S06, PD06, SH11, W01, W04, R01, R02, R03 y AB16 sin cerrarlas. Ninguna lectura normativa equivale a concepto oficial.

- **S05/S06 (plagas):** en shiitake en bolsa, *Trichoderma harzianum* fue el 68 % de 59 aislamientos en China, con brotes sobre todo después del riego de la primera cosecha; no se controla con temperatura (mismo óptimo, crecimiento 2–4 veces mayor). *Lycoriella ingenua* dañó 5,3–30,3 % de cuerpos fructíferos en Corea (35,2 días huevo-adulto a 16 °C, 25,8 a 20 °C). No hay umbral ni malla publicados para shiitake; los umbrales de Pensilvania son de champiñón. Ácaros depredadores redujeron adultos 60–80 % en Corea. No se halló plaguicida con registro ICA para hongos (tablero no filtrable; sin confirmar).
- **PD06 y sustrato de SH11:** ~5 kg de sustrato agotado húmedo por kg de hongo; reúso al 5–10 % en sustrato nuevo sin reemplazar el salvado; cultivos sucesivos y compost son la vía realista en finca. Entregarlo o venderlo como abono cae en la Res. ICA 150/2003 (reemplazo en borrador, expedición sin confirmar). Sin datos sobre supervivencia de semillas de *Ulex*: el sustrato de SH11 sigue retenido en el predio.
- **W01/W04/R02 (agua):** MGAP (USDA/AMI) exige calidad de agua potable para riego y humidificación y análisis de la fuente cada seis meses. Brote de *Legionella* documentado por un nebulizador ultrasónico; FDA pide desinfección semanal con hipoclorito ≥ 50 ppm. Res. 2115/2007 vigente; Res. 1764/2026 lista laboratorios autorizados cerca de Tenjo. El agua de remojo y lavado es agua residual no doméstica; no se halló exención de permiso de vertimiento al suelo para un cultivo pequeño. Obra y energía de R02 no se investigaron.
- **R01/R03/AB16 (venta en fresco):** el art. 37 de la Res. 2674/2013 (mod. Res. 3168/2015) exceptúa de registro a hortalizas frescas sin transformación; el shiitake es la subpartida 0709.54. Por la misma partida está excluido de IVA, y el ABC de Minsalud lo exceptúa de tabla nutricional y sellos. Sin concepto INVIMA. La autoridad que inscribe y visita la sala de empaque en Tenjo (R03) sigue sin confirmar. BPA ICA (Res. 30021/2017) voluntaria y sin mención de hongos.
- **Conexión nueva:** el remojo posterior a la primera cosecha concentra el riesgo de *Trichoderma* (S05), el requisito de agua potable (W01) y el vertimiento no doméstico (W04). Por instrucción del propietario (2026-12-01) se convirtió en el SOP piloto `../06_operations/remojo_shiitake_sop_piloto_v1.md` (DOC-0161), con parámetros provisionales P1–P5 y revisión el 2027-03-01. Los hallazgos regulatorios se incorporaron a `../07_business/regulatory_framework.md`.
- **Pasos propuestos:** trampas amarillas e identificación taxonómica desde la primera bolsa; análisis de agua en fuente y punto de uso; análisis de laboratorio del primer sustrato agotado; prueba de germinación del sustrato de retamo; consultas escritas a INVIMA, Secretarías de Salud de Tenjo y Cundinamarca, ICA seccional y CAR Sabana Centro, con radicados archivados en el repositorio.

## Evidencia consultiva añadida — 2026-12-01 (DR-08–DR-16)

[DOC-0159 — Validación de proceso y fisiología de bloques en Tenjo](investigacion_consultiva_dr08_dr16_2026-12-01.md) reúne evidencia externa, límites de transferencia y criterios de cierre para SH03–SH05, SH07, SH09, SH11, SH16–SH17, ALT03–ALT06, AER01–AER09, AB02, AB05–AB07, AB10–AB11, AB15–AB16, AB20 y HE05–HE08. Incluye diagnóstico de contaminación, penetración térmica, fisiología hídrica, fotobiología, energía, ventilación, materiales y cadena fría. No modifica criterios operativos, prioridades aprobadas ni estado de las preguntas. La matriz §10 del informe conserva la correspondencia y los entregables de validación; no hay nuevos resultados de campo.

## Evidencia consultiva añadida — 2026-12-12 (informe integral sobre *Lentinula edodes*)

`09_research/verificacion_informe_shiitake_lentinula_2026-12-12.md` (DOC-0166) contrasta el informe entregado el 2026-12-12. Ninguna pregunta queda cerrada.

- **SH16 (luz azul):** Kim et al. 2024 (*Mycobiology*, doi 10.1080/12298093.2024.2430052) confirma en resumen 1.090 y 555 g por 3 kg de medio, y ergotioneína ~2,8 mg/g (L808) frente a ~1,2 mg/g (Sanbackhyang); el acortamiento del ciclo es cualitativo, sin días. Tier 1, aplicabilidad local baja: el ensayo en Tenjo debe usar la cepa del proyecto.
- **SH08 (base de BE):** el informe da 74,1 % BE con 741,4 g por bolsa sin declarar tamaño de bolsa ni base seca. Mismo problema que DOC-0164.
- **Ciclo y duración de incubación:** el informe da 2–4 meses (bloques), 120–150 días (§3.2) y 2–3 meses de ciclo activo (§3.3). La KB mantiene 90–150 días (tier B). Sin cerrar; dato de piloto.
- **Inducción a 17–19 °C:** fuera del rango de fructificación de la KB (12–18 °C; setpoint 15 °C). Pendiente de cepa y piloto.
- **Genética:** Li et al. 2017 (*Front. Microbiol.*, doi 10.3389/fmicb.2017.00237) confirma 89 cultivares, 873 alelos y 43 marcadores. El número de rasgos con asociación MLM no coincide (informe: 11; resumen: 4). Verificar en el texto completo. Sin aplicación operativa hoy.
- **Fuentes no localizadas:** el estudio de *Penicillium raciborskii* (lisis hifal, zona de lacasas a 20 días) y el estudio colombiano de bacterias persistentes (Bogotá, Salto del Tequendama). Si el propietario tiene el original, reabrir.
- **Mercado:** las cifras de producción y el CAGR por impulsor (suma 5,7 puntos) no tienen fuente identificable ni línea base. No entran a `07_business/` hasta contar con el informe primario.

## Investigación documental de preguntas abiertas — 2026-12-14

`09_research/investigacion_preguntas_abiertas_2026-12-14.md` (DOC-0167) revisó 45 preguntas con cinco agentes documentales. **Ninguna se cierra.** Las preguntas siguen abiertas; el estado documental es:

- **Respuesta parcial con literatura:** SH02, SH04, SH08, SH10, SH16, SH17, ALT04, AB02, AB05, AB08, AB09, AB16, AB17, AB18, PD02, PD04, PD06, HE02, HE05, HE07, HE08, CQ01, CQ02, CQ03, CQ04 (apertura).
- **No respondible con literatura; requiere medición en Tenjo:** SH07, SH09, PD03, PD05, ALT07, AER03, HE04, AB07 (disponibilidad), AB10, AB11, AB20, SH11.
- **Requiere respuesta oficial o de proveedor:** SH15 (ICA), AB02 (CAR), AB16 (CAR y Secretaría de Salud), AB18 (INVIMA), AB01, SH12.
- **Requiere decisión humana:** SH08 (definición de BE), CQ05, CQ06.
- **No respondible con literatura:** HE09 (retamo en *Hericium*). Ningún estudio mide tolerancia del hongo a retamo o a fenoles añadidos; el diseño de placa está en DOC-0167.

Cambios en el estado de preguntas concretas:

- **SH16 (luz azul):** Kim et al. 2024 (texto completo) da, en bolsa, azul frente a blanco con igual duración: L808 555 ± 60 g frente a 360 ± 69 g (100 d); Sanbackhyang 1.090 ± 106 g frente a 611 ± 100 g (100 d). El acortamiento del ciclo es inferido, no medido en días. Ningún estudio prueba 10 °C. Sigue abierta: el piloto debe usar la cepa del proyecto.
- **SH10 (Ca(OH)₂ frente a CaCO₃):** no existe comparación directa. Se confirma que 1 % CaCO₃ superó a 0 % y 2 %. Sigue abierta.
- **ALT04 (CO₂ por kg):** Jomura 2020 da 73,2 a 549,8 mg CO₂/kg·h a 25 °C en aserrín con 20 % salvado; la base de masa no está declarada. «Placa» es correcto (aserrín en placa de 9 cm); la base del kg no es explícita.
- **AB11 (*Acacia decurrens*):** la afirmación de que sirve con 20 % de salvado no tiene respaldo público. Debe marcarse como no respaldada.
- **HE02 (temperatura de *Hericium*):** Atila et al. 2021 da primordios a 25 °C en algunos aislados y a 15–20 °C en otros. La KB citaba «Tabi et al. 2021»; corregido a Atila (Crossref, 2026-12-14).
- **CO₂ ≤1.200 ppm (`lentinula_edodes.md`):** sin fuente identificada; las analogías en *Pleurotus* sugieren umbrales más altos. Tres cifras sin fuente (1.000, 1.200 y 1.500 ppm): requiere decisión del propietario.

## Valores por defecto aprobados — 2026-12-14

Aprobados por el propietario como opción de trabajo mientras no haya dato local. Se revisan con el lote 1.

- **SH08 (definición de BE):** BE = masa fresca cosechada ÷ masa seca inicial del sustrato × 100, en base seca. Registrar la masa húmeda de cada bolsa para poder recalcular (DOC-0164).
- **CQ05 (longitud de pie):** cortar solo la base para retirar el sustrato, sin acortar el pie, y anotar su longitud. No se fija un número sin comprador.
- **CQ06 (equivalencia de calidad):** no declarar equivalencia. Usar las categorías provisionales Premium/Estándar de `06_operations/quality_control.md` y anotar, por comprador, a qué grado corresponde cada una.
- **CO₂ de fructificación (1.000 ppm):** piloto con revisión ≤ 2027-03-14 (ver `01_species/lentinula_edodes.md`).
