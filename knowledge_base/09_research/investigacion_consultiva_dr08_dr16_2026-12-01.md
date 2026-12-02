---
title: "Validación de proceso y fisiología de bloques en Tenjo — DR-08 a DR-16"
document_id: DOC-0159
category: research
load_priority: on_request
last_reviewed: 2026-12-01
status: draft
authority: advisory_research
confidence: medium
related_documents:
  - commissioning_validation_research.md
  - unresolved_questions.md
  - auditoria_kb_y_vacios_2026-11-28.md
  - tendencias_cultivo_shiitake_2026-11-08.md
  - microclima_operacion_remota_2026-11-04/informe.md
  - genetica_sustratos_shiitake_2026-11-04/informe.md
  - calidad_poscosecha_economia_shiitake_2026-11-04.md
  - retamo_espinoso_shiitake_2026-10-31.md
  - ../06_operations/operational_commissioning.md
  - ../06_operations/lote1_shiitake_especificacion_ambiental.md
  - ../06_operations/piloto_shiitake_incubacion_protocolo.md
---

# Validación de proceso y fisiología de bloques en Tenjo

Investigación consultiva, 2026-12-01. No libera lotes, recetas, compras, equipos, consignas ni cambios de firmware. Identificador documental: DOC-0159. Las referencias S01–S23 son locales a este informe. Tier 1: artículos primarios revisados por pares, documentos normativos y de autoridades; Tier 2: fabricante o fuente técnica institucional; Tier 3: cálculo, inferencia o propuesta local. Ningún resultado es field-measured en Tenjo.

## 1. Línea base y método

Lectura dirigida mediante GitHub de main: CURRENT_OPERATIONS, FARM_BRAIN, DOC-0122/0123, matriz G1–G5, commissioning_validation_research, contamination, sterilization, unresolved_questions y dossiers de microclima, genética, retamo, calidad y tendencias. No se hizo checkout ni se ejecutó CI. Las referencias externas son búsquedas dirigidas en español e inglés; el registro final distingue texto completo, resumen y metadatos. No es revisión sistemática. No se leyó la totalidad de la biblioteca ni se inspeccionó la finca.

Al corte, el propietario declara comisionado el 1941X; evidencia G1–G5 pendiente de adjuntar. Cero lotes activos. DEC-033 aprueba DOC-0122 v2: 30 bloques de 2 kg húmedos antes de spawn, 10% spawn, 22 °C aire y 0,5 °C histéresis como piloto. DOC-0123 reabre instrumentación de núcleo antes de cargar más de cuatro bolsas; la especificación no elimina esa dependencia. Microlote de cuatro bolsas de 2,5 kg preinoculación es una carga distinta. No extrapolar validación entre formatos. Shiitake prioritario; Hericium siguiente fase.

## 2. DR-08 — Esterilización y penetración térmica (SH05, G1–G5)

**Posición previa:** la KB ya distingue distribución de temperatura, penetración, come-up, indicadores, F0 y desempeño del cultivo. La contribución es verificar manual oficial y precisar el expediente de evidencia.

**S01:** manual oficial 06/2023, modelos 1915X/1925X/1941X, portada y pág. impresa 1. La tabla corrige presión por elevación. La portada excluye cocinar/procesar alimentos; confirmar con fabricante y técnico el uso de sustrato no destinado al consumo directo, la revisión aplicable al serial y límites de componentes. La tabla no certifica un ciclo de bloques. El producto oficial S02 confirma volumen bruto 39 L; no representa volumen útil de carga.

**Física (Tier 3):** P absoluta = P atmosférica + P manométrica. A 2.600 m, atmósfera estándar ~73,7 kPa; para vapor saturado a 121,1 °C se requieren ~205 kPa absolutos, equivalentes teóricamente a ~131 kPa manométricos. Es un cálculo explicativo, no una instrucción de presión ni permiso para aumentar la presión. Aire residual, incertidumbre del manómetro y punto frío impiden inferir temperatura de producto. No modificar válvulas, penetraciones ni recipientes; instrumentalización solo con equipo compatible y aprobación competente.

**S03:** CDC usa indicadores de esporas de Geobacillus stearothermophilus para vapor, y reporta D121 de 1–2 min en sus indicadores de referencia. Se trata de esterilización sanitaria, no criterio agronómico de liberación. Usar ficha del indicador concreto (población, D, z, condiciones de lectura y controles). F0 = integral de 10^((Tproducto − 121,1)/z) dt, con z=10 °C únicamente como convención F0; la letalidad específica depende del organismo. G2 propone F0≥15 min en tres corridas e indicadores negativos; falta justificar objetivo y alcance microbiológico. Un indicador negativo no prueba esterilidad de cada bolsa. Un control positivo inválido invalida interpretación del BI.

**Expediente de cierre:** serial/manual y constancia de integridad; calibración trazable de instrumentos con incertidumbre; esquema de carga y configuración; series de cámara y producto con ID de sonda; mínimo térmico observado y repetibilidad entre ciclos; lote y resultado de indicadores con controles; integridad de filtros/sellos; sentinelas A/B y spawn C; rendimiento y tiempos reales. Mantener correcciones de manometría y datos crudos. A/B/C complementan la evidencia, no sustituyen G1/G2. Ante ausencia de registros, recuperar los ya obtenidos antes de plantear repeticiones. No realizar ensayos presurizados improvisados.

**Cierre:** aprobación de G1–G5 por responsable competente y propietario con carga representativa y trazabilidad; la literatura no cierra SH05. Confianza alta en física y separación de estudios; baja en estado de campo.

## 3. DR-09 — Diagnóstico y atribución de contaminaciones

**Posición previa:** contamination.md contiene guía visual y momentos de aparición; C5 de operational_commissioning ya establece que detección no equivale a origen. La mejora es armonizar el lenguaje de diagnóstico y cuantificar incertidumbre.

Cao et al. (2024; S04, texto completo) investigaron 150 muestras de sustrato de shiitake afectado en cuatro provincias chinas; identificaron 14 especies en 90 aislados de Trichoderma. La resistencia in vitro varió entre cepas. Otro estudio previo (S05, resumen) también encontró diversidad. La apariencia verde no permite identificar especie ni extrapolar frecuencias a Tenjo. No cultivar ni abrir contaminantes desconocidos en zona limpia; aislamiento de bolsa cerrada y diagnóstico por laboratorio competente si el patrón lo justifica.

| Observación | Hipótesis diferencial | Evidencia necesaria |
|---|---|---|
| Parche verde | Moho esporulante, compatible con Trichoderma u otros géneros | Fotografía cerrada; identificación de laboratorio si recurrente |
| Humedad anormal, grano apelmazado, aspecto viscoso | Deterioro bacteriano o exceso de agua; no específico | Historial de humedad, comparación con controles, laboratorio |
| Negro o naranja | Moho pigmentado u otro cambio del sustrato | No inferir género por color; aislamiento y evaluación externa |
| Pardeamiento uniforme en shiitake maduro | Desarrollo fisiológico esperable | Cronología, patrón, fotos y progreso |
| Colonización detenida sin manchas | Vigor, temperatura, humedad, compactación, inhibición o contaminación no visible | Series y comparación con lote de referencia |

**Matriz causal (Tier 3):** A = bolsa procesada intacta sin inocular; B = manipulación equivalente sin spawn; C = evaluación de lote de spawn por laboratorio, con blancos. A positivo orienta hacia proceso térmico, integridad o enfriamiento; A negativo/B positivo orienta a manipulación/sellado; A y B negativos/C alterado orienta hacia spawn. Ninguno demuestra origen único, especialmente con muestras pequeñas. Registrar posición térmica, operador, turno, lote de spawn, fecha última inspección negativa y primera positiva, área afectada, condición del filtro y causa con nivel de certeza. Si se observan 0 fallos en n unidades independientes, límite superior unilateral aproximado 95% = 1−0,05^(1/n): n=4 → 52,7%; n=30 → 9,5%. Bolsas de una sola tanda no son réplicas independientes del proceso térmico. Evitar doble conteo de pérdida al descarte y al cierre de cosecha.

**Cierre:** concordancia entre patrón, controles y trazabilidad; mantener categoría desconocida si no hay evidencia. No reemplazar laboratorio con clasificación fotográfica. Confianza alta en diversidad; baja en etiología local.

## 4. DR-10 — Fisiología hídrica (SH03/04/07, HE05/06)

Humedad gravimétrica, actividad de agua aw y potencial hídrico ψ describen propiedades distintas. Humedad bh = agua/masa húmeda; bs = agua/masa seca. aw es presión de vapor relativa de equilibrio; ψ total incluye componentes osmóticos, matriciales y otros. Para equilibrio isotérmico, ψ ≈ RT/Vw ln(aw). A 22 °C, ψ −0,5 MPa equivale a aw ~0,9963 y −4 MPa a ~0,971 (cálculo ideal, no calibración de sustrato). Un sensor de HR de cámara no mide aw interna. Cambios pequeños cerca de aw=1 exigen instrumento con resolución e incertidumbre adecuadas.

Ohga 1999 (S06, resumen original indexado, tres genotipos): ψ alrededor de −0,5 MPa favoreció crecimiento en los sistemas estudiados; observó ~−0,7 MPa antes y ~−4 MPa tras fructificación, con recuperación tras remojo. Koo et al. 1999 (S07, resumen editorial) compararon 43/55/64/69% de humedad: crecimiento/degradación y primordios no respondieron igual y hubo interacción con cepa. No convertir estos porcentajes en consigna universal. Rocha et al. 2025 (S08, texto completo) cruzaron geometría/masa 2 y 3,5 kg con inmersión/inyección; las respuestas de rendimiento cambiaron según formato. ARK-002/003 ya lo reconocen; no se propone inyección operacional.

**Medición local:** registrar masa seca inicial por ingrediente y humedad medida, masa del bloque antes/después de proceso, inoculación, colonización, antes/después de inducción y cada flush; pesaje de cosecha fresca y submuestra seca cuando sea pertinente. Pérdida de peso incluye agua, carbono respirado, exudados y manipulación: no atribuir toda a evaporación. Control no biológico permite acotar pérdida física, sin asumir idéntica estructura. Ensayos destructivos de humedad/aw en bloques testigo separados; no perforar bolsas de producción. Registrar volumen de agua retenida tras escurrido estandarizado, tiempo, temperatura y fenotipo. Diferenciar agua aplicada de agua absorbida.

**Ensayo posterior al baseline:** una sola variable de formulación hídrica o inducción; misma cepa, lote de pellets, geometría, filtro y tanda balanceada. Comparar tiempo de colonización, pardeamiento, agua retenida, contaminación, BE y rendimiento vendible por flush. No aprobar un valor desde la literatura.

**Cierre:** repetibilidad y respuesta de cepa local, curvas masa–madurez–rendimiento; confianza media en transferibilidad.

## 5. DR-11 — Fotobiología (SH16, HE02/03)

Huang et al. 2020 (S09, métodos/resultados completos) estudiaron ACCC50302 en paquetes de hasta 1 kg, colonizados a oscuras. Después compararon 455 nm, 80 µmol m−2 s−1 frente a oscuridad durante 45 días; reportaron mayor área parda y cambios transcriptómicos/enzimáticos. Es importante registrar que 80 µmol no es el régimen tenue de ~4 µmol de SH16. Las dos condiciones no son equivalentes. El artículo no prueba una curva dosis-respuesta ni un umbral universal.

S10 (2024, resumen/indexación; texto completo bloqueado) reporta efectos del azul sobre producción y ergotionina de shiitake; no se extraen consignas de su metodología no recuperada. S11 (2019, resumen, Sanjo 701ho en PDA) evalúa espectros en pardeamiento; soporte de mecanismo, no producción. S12 (2026, resumen, Hericium) evalúa expresión proteica del micelio por espectro, no respuesta productiva del carpóforo. No transferir a fructificación de melena de león.

**Metrología:** registrar espectro o ficha de luminaria, PPFD (µmol m−2 s−1), fotoperiodo y distancia; lux solo como proxy para la misma luminaria y espectro. Para luz monocromática ideal de 455 nm, 4 µmol m−2 s−1 ≈1,05 W/m² y ~35 lux usando V(455)≈0,048; aproximación física, no conversión general. Dosis diaria = PPFD × segundos iluminados / 10^6. Ejemplo: 4 µmol durante 12 h = 0,173 mol/m²/día. No implica que esa dosis sea biológicamente suficiente. Mapear luz a altura de bloque y niveles de rack; medir T junto a luminaria. Luz blanca regulable puede servir de referencia; separar fase vegetativa, pardeamiento e inducción/fructificación.

**Ensayo:** después de baseline, comparar blanco de referencia y azul en zonas independientes, con exposición medida, temperatura y CO2 equivalentes. Cámara o zona óptica independiente es unidad experimental; repetir ciclos y alternar asignación para evitar confundir posición. Respuestas: tiempo y porcentaje de pardeamiento, primordios, masa vendible, defectos. No adquirir ni instalar luminaria a partir de este informe. Confianza alta en mecanismo, baja en dosis local.

## 6. DR-12 — Modelo térmico y económico (ALT04, AB15/06)

La KB ya propone balance entálpico. S13 es medición de una planta industrial de Agaricus; apoya medir entalpía de aire y energía, no transferir kWh/kg a Tenjo. S14 Jomura et al. (2020), ya auditado en DOC-0151, mide respiración en placas; la conversión a W/kg es un prior no una medición de bloque.

Modelo lumped: C_eff dT/dt = Q_heater + Q_met + Q_solar − UA(T−Text) − ρ cp q(T−Text) − Q_lat. C_eff J/K, UA W/K, q m³/s. Para la cámara de fructificación usar flujo de aire seco y diferencia de entalpía si hay humedad; no sumar doble el calor latente ya incorporado en entalpía. Desacoplar envolvente de terraza y caja. Termómetro aire no verifica núcleo.

Sensibilidad ilustrativa: 30 × 2 kg × 0,4 = 24 kg secos (excluye spawn). 0,3 / 1,5 / 3 W/kg ⇒ 7,2 / 36 / 72 W metabólicos hipotéticos. A 73,7 kPa y 15 °C, densidad aire seco ~0,89 kg/m³. Si q=50 m³/h y ΔT=10 K, pérdida sensible ~124 W; si UA=3 W/K, conducción 30 W. Valores de q y UA son arbitrarios, no mediciones. La cámara de incubación no necesariamente opera con este caudal. Capacidad de 42 W del calefactor es hipótesis del protocolo hasta medir resistencia y comprobar instalación. No equiparar capacidad térmica con potencia consumida. Un ensayo con masa inerte no simula calor metabólico.

**Calificación:** recuperar serie reciente de Inkbird, datos externos y potencia real si disponibles. Ejecutar solo tras protecciones y revisión eléctrica: registrar calentamiento/enfriamiento vacío y carga inerte, consumo, T ambiente y caja, estados de control, apertura, viento/sol. Ajustar modelo a periodos nocturnos estables, validar en periodos separados, reportar residuos y parámetros no identificables. Con cargas vivas, añadir sonda núcleo y estimación metabólica, no inferirla de aire únicamente. Registrar energía por etapa (eléctrica kWh y propano kg o MJ separado), agua, trabajo, masa vendible y descartes. KPI kWh/kg vendible = electricidad asignada/masa vendible del ciclo; indefinido cuando masa vendible=0. Mantener también energía por bloque iniciado; no dividir por cosecha teórica.

**Cierre:** perfil 14 días, calificación térmica con carga, fallo seguro, incertidumbre documentada; datos de ciclo completo antes de costo comercial. Confianza alta en balance, baja en parámetros locales.

## 7. DR-13 — Metrología de ventilación (ALT01–06, AER01–09)

S15 ASTM E741-24, alcance público: dilución de trazador caracteriza renovación de una zona, presupone concentración representativa y condiciones de ensayo definidas. No se ha consultado la norma completa ni se afirma conformidad. S16 Testo 405i ficha oficial: medición de velocidad y cálculo de caudal con sección; confirmar correcciones de densidad/altitud e incertidumbre del instrumento antes de aplicar factores. S17 Lee et al. (2012, referencia primaria previamente auditada) muestra efecto de configuración de bolsa sobre intercambio interno. Aire de cámara y atmósfera de bolsa son variables distintas.

Caudal efectivo Q = integral de velocidad normal sobre sección; aproximación Q = A×velocidad media espacial. Ducto nominal 4 pulgadas, diámetro interior hipotético 0,1016 m: A=0,00811 m², 1 m/s ⇒ 29,2 m³/h. Usar diámetro interior real. Carpa 4×4×80 in: volumen bruto ~3,02 m³, 29,2 m³/h ⇒ 9,7 h−1 teóricos si es aire exterior y zona bien mezclada; recirculación no suma ACH. Ventilador nominal no es caudal instalado. Medir presión diferencial con manómetro independiente (Pa), filtros limpios y usados; puntos de velocidad por sección y flujo representativo, evitando codos y chorros no desarrollados. En serie con la misma geometría, densidad menor reduce presión disponible y resistencias aerodinámicas; no existe multiplicador universal 1,37 para Q volumétrico.

En zona vacía sin generación ni trazador adicional, ACH = ln[(C0−Cext)/(Ct−Cext)]/Δt(h). Ejemplo teórico 1200→800 ppm, fondo 400 ppm en 10 min: 4,16 h−1. Usar concentración de fondo medida, mezcla comprobada, varias ubicaciones, pendiente de ln(C−Cext) y ajuste de residuos. No generar CO2 con combustión ni liberar gas sin procedimiento competente; una prueba con trazador apropiado debe realizarse de manera segura y sin personas expuestas. Con bloques vivos el término G de generación impide aplicar la fórmula simple; balance dC/dt=G/V−(Q/V)(C−Cext), unidades consistentes, fuente convertida según P/T. Revisar compensación SCD30: altitud o presión, no ambas.

**Campaña:** medir caudal/ΔP para velocidades de cada ventilador y configuraciones de compuerta, mapear aire en tres alturas y zonas próximas al producto; cuantificar uniformidad y recuperación de CO2 tras cambios de estado, repetir con racks y bloques. Comparar caudal ductal con ACH efectivo; discrepancia orienta a fugas, mezcla o error instrumental. No usar humo contaminante en zona productiva. No confundir velocidad en ducto con velocidad junto al carpóforo. Mantener control de CO2 como diagnóstico hasta aprobación.

**Cierre:** curva de operación real, incertidumbre, distribución y respuesta con carga, no umbral universal.

## 8. DR-14 — Materias primas colombianas (AB02/07–11/20, SH11/17)

Cenicafé S18 documenta desarrollo de cultivo de shiitake en subproductos de café; S19, boletín regional, abarca producción sobre residuos agrícolas. Se recuperaron fichas institucionales, no nuevas tablas completas; la KB ya contiene una lectura más detallada. Royse y Sánchez-Vázquez (S20, resumen) compararon cuatro fracciones de partículas de madera en tres cultivos; granulometría afecta productividad. No hay equivalencia entre tamiz de pellet seco y distribución tras hidratar. La auditoría previa no encontró prueba directa de L. edodes en Acacia mangium, A. decurrens o los nogales candidatos; no se convierte ausencia de evidencia en contraindicación universal. Retamo tiene ensayo reducido autorizado el 1 dic bajo condiciones DOC-0129, sin inferir autorización nueva, inocuidad ni cumplimiento CAR.

**Ficha de lote propuesta:** especie botánica y parte (albura/duramen/corteza), procedencia legal, proveedor/lote, proceso y aditivos, humedad inicial, masa seca, fracciones de tamaño seco e hidratado, densidad a granel y compactada, retención de agua con método repetible, pH, variabilidad entre sacos. Trazabilidad documentada y exclusión de madera tratada, aglomerados, MDF, pinturas, adhesivos o residuos de origen no confirmado. Ensayos analíticos de extractivos/elementos contaminantes por laboratorio según material/riesgo; C:N no reemplaza química ni propiedades físicas. No asumir que pellets para combustible son aptos para cultivo alimentario. Una prueba de crecimiento en placa no acredita inocuidad del carpóforo.

**Secuencia:** establecer referencia de madera trazable, conservar muestra de cada lote, caracterizar lotes independientes; evaluar inhibición por laboratorio en materiales experimentales, luego comparación de sustitución en bolsa únicamente tras aprobación. Balancear tanda térmica y posición; medir colonización, contaminación, rendimiento por flush, BE y costo/kg vendible. Mantener retamo confinado y consultar CAR antes de adquisición/transporte/uso de invasoras; no se verificó aquí requisito específico. Priorizar sustrato reproducible del lote 1 antes de abrir múltiples materiales.

**Cierre:** ficha de origen, pruebas de proceso y biológicas independientes, evaluación de riesgos alimentarios; ninguna madera nueva se libera. Confianza media; falta caracterización local.

## 9. DR-16 — Inocuidad y cadena fría (AB05/16, HE08, CQ)

Kim et al. 2016 (S21, texto completo) analizaron 90 productos shiitake de Virginia y comercio online; 28 eran frescos. Detectaron Listeria spp. en tres frescos, no L. monocytogenes, Salmonella ni E. coli en esas muestras; aw fresca ~0,99. Los recuentos no son límites legales ni prevalencia colombiana. S22, ensayo Hericium 2025, comparó 5,13,21 °C; midió microbiología a 5 y 21 °C, con deterioro evidente a 21 °C al día 7 y aumento de recuentos refrigerados hacia el día 14. Es una referencia de riesgo y diseño, no garantía de siete días. S23, FDA, aconseja refrigeración y empaque respirable para hongos en el contexto de morels y otros silvestres/cultivados; orientación general de manejo. No iniciar envasado hermético, al vacío o atmósfera modificada sin validación específica de seguridad, gases y cadena fría.

Plan: separar calidad sensorial (masa, color, firmeza, defectos) e inocuidad (peligros microbiológicos y químicos, higiene y trazabilidad). Identificar riesgos con profesional de alimentos: agua, superficies, manipuladores, temperatura, materia prima y transporte. Laboratorio competente define panel, método y criterios según especie, producto y destino. Incluir microorganismos indicadores y patógenos pertinentes, sin confundir ausencia en muestra con garantía de lote. No cultivar patógenos ni realizar challenge tests en finca. Comparar empaque ventilado de referencia y alternativa aprobada; réplicas por paquetes y días en varias cosechas independientes. Registrar temperatura de producto, no solo aire, y excursiones reales. Ejemplo de puntos de observación 0/3/5/7 días como agenda consultiva, con extensión solo si resultados y profesional lo justifican; no son fechas de consumo. Muestreo microbiológico destructivo separado de evaluación sensorial; no degustar muestras de ensayos de vida útil vencidos o sospechosos. Estimar vida útil conservadora según el primer criterio incumplido y margen decidido por responsable competente.

Regulación: texto oficial Resolución 2674/2013 (R1) y página INVIMA sobre excepciones art. 37 (R2); no se ha obtenido respuesta escrita para clasificación de hongo fresco entero y operación específica. No asumir exención por analogía con vegetales; verificar requisitos para empaque, transformación, rotulado, frío y autoridad territorial antes de comercializar. El presente informe no determina autorización sanitaria.

**Cierre:** especificación por especie y empaque, estudios locales, trazabilidad/retirada y criterio microbiológico aplicable confirmado. Confianza alta en necesidad de frío; baja en vida útil específica de Tenjo.

## 10. Integración y matriz de cierre

| Línea | Acuerdo/novedad | Entregable mínimo | Destino sugerido | Estado |
|---|---|---|---|---|
| DR-08 | Manual oficial y expediente; G2 no justificado por CDC | registros G1–G5 | operational_commissioning, SH05 | abierta |
| DR-09 | taxonomía no visual, incertidumbre de cero fallos | controles y registro causa/confianza | C5, contamination | abierta |
| DR-10 | ψ/aw y masa por fase | curva hídrica por lote | SH03/04/07, ARK-002/003 | abierta |
| DR-11 | contraste entre dosis de fuentes | mapa espectral y comparación | SH16 | abierta |
| DR-12 | balance y sensibilidad, no medición | energía y validación separada | ALT04, AB15 | abierta |
| DR-13 | contrastar flujo y ACH, no equivalencia | mapa q/ΔP/CO2 | ALT03–06, AER | abierta |
| DR-14 | aceptación por lote y propiedades físicas | ficha proveedor y control | AB02/07/10/11/20, SH11 | abierta |
| DR-16 | evidencia específica Hericium y muestreo | calidad, microbiología, frío | AB05/16, HE08 | abierta |

Orden propuesto: recuperar evidencia G1–G5 y resolver instrumentación antes de ampliar carga; instrumentar ensayos térmicos y ventilación; iniciar baseline biológico trazable después de liberación; pesar/fotografiar durante el ciclo; evaluar luz y materiales en ensayos independientes posteriores; validar empaque y vida útil antes de venta. La elección de prioridad es consultiva. No ejecutar simultáneamente todos los tratamientos: confundiría la atribución.

## 11. Fuentes y alcance de lectura

- S01 (Tier 2) All American 1930, Operating Instructions, 06/2023, portada, p. 1 impresa y sección Operation (texto y páginas visuales revisadas): https://cdn.shopify.com/s/files/1/0860/0518/6835/files/1915X-1925X-1941X_Non_Elec_Sterilizer_Instruction_6-19-23_English.pdf?v=1760013517
- S02 (Tier 2) ficha fabricante 1941X, 39 L: https://www.allamerican1930.com/products/1941x-sterilizer
- S03 (Tier 1 autoridad sanitaria, alcance hospitalario) CDC, Steam Sterilization: https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/steam-sterilization.html ; registro de monitoreo: https://www.cdc.gov/infection-control/hcp/disinfection-sterilization/summary-recommendations.html
- S04 (Tier 1, texto completo) Cao et al. 2024. https://doi.org/10.3389/fmicb.2023.1288585
- S05 (Tier 1, resumen) Diversity and effect of Trichoderma spp. 2016. https://doi.org/10.1002/mbo3.364
- S06 (Tier 1, resumen indexado) Ohga 1999. https://doi.org/10.1007/BF00833500 ; https://agris.fao.org/search/en/records/65df22a14c5aef494fe03110
- S07 (Tier 1, resumen editorial) Koo et al. 1999. https://doi.org/10.24465/apmsb.7.4_169
- S08 (Tier 1, texto completo) Impact of Substrate Amount and Fruiting Induction Methods, 2025. https://doi.org/10.3390/horticulturae11080915
- S09 (Tier 1, texto completo) Huang et al. 2020. https://pmc.ncbi.nlm.nih.gov/articles/PMC7267012/
- S10 (Tier 1, resumen/indexación; 403/CAPTCHA texto completo) Effects of Blue Light on Fruiting Body Production and Ergothioneine Content, 2024. https://doi.org/10.1080/12298093.2024.2430052
- S11 (Tier 1, resumen) Effect of Light Wavelengths on Mycelial Browning, 2019. https://www.kci.go.kr/kciportal/ci/sereArticleSearch/ciSereArtiView.kci?sereArticleSearchBean.artiId=ART002455553
- S12 (Tier 1, resumen/indexación) Comparative proteomic analysis, Hericium, 2026. https://pmc.ncbi.nlm.nih.gov/articles/PMC13006603/
- S13 (Tier 1, extracto; texto completo no recuperado) Evaluation of energy requirements of an industrial scale plant for cultivation of white button mushroom. https://www.agroengineering.org/jae/article/view/1000/842
- S14 (Tier 1, ya auditado en DOC-0151; no relectura completa en esta sesión) Jomura et al. 2020. https://doi.org/10.1371/journal.pone.0232049
- S15 (Tier 1 norma, alcance público únicamente) ASTM E741-24. https://store.astm.org/e0741-24.html
- S16 (Tier 2, fabricante) Testo 405i: https://www.testo.com/en-US/testo-405-i-thermal-anemometer-with-smartphone-operation/p/0560-1405
- S17 (Tier 1, previamente auditado en DOC-0151; extracto) Lee et al. 2012. https://doi.org/10.5941/MYCO.2012.40.3.164
- S18 (Tier 2, ficha institucional; no relectura de tablas) Cenicafé, Cultivo de shiitake en subproductos del café. https://doi.org/10.38141/10779/0287
- S19 (Tier 2, ficha institucional) Cenicafé, Cultivo de hongos medicinales en residuos agrícolas de la zona cafetera. https://doi.org/10.38141/10781/028
- S20 (Tier 1, resumen) Royse & Sánchez-Vázquez 2001. https://pubmed.ncbi.nlm.nih.gov/11198174/
- S21 (Tier 1, texto completo) Kim et al. 2016. https://www.jstage.jst.go.jp/article/foodsafetyfscj/advpub/0/advpub_2016005/_html/-char/ja
- S22 (Tier 1, texto completo) Storage Temperature Effect on Quality and Shelf-Life of Hericium erinaceus Mushroom, 2025. https://doi.org/10.3390/horticulturae11020158
- S23 (Tier 1 autoridad, orientación general) FDA, Investigation of Illnesses: Morel Mushrooms. https://www.fda.gov/food/outbreaks-foodborne-illness/investigation-illnesses-morel-mushrooms-may-2023
- R1 (fuente normativa oficial) https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm
- R2 (autoridad) https://www.invima.gov.co/productos-vigilados/alimentos/otros-alimentos-y-bebidas

## 12. Notas de PR

Clase: research. Ruta propuesta: knowledge_base/09_research/investigacion_consultiva_dr08_dr16_2026-12-01.md. DOC-0159 asignado para esta propuesta de incorporación; se añade una entrada al INDEX.yaml y una referencia desde unresolved_questions, sin duplicar contenido. No alterar tablas canónicas ni declarar preguntas cerradas. La ejecución de los verificadores del repositorio y la revisión humana quedan pendientes antes de merge. No hay datos de campo nuevos ni confirmaciones de proveedor o autoridad.
