# Software de gestión de granjas de setas, trazabilidad y obligaciones de registro en Colombia

> **Alcance y advertencia.** Esto es investigación, no asesoría legal. Toda interpretación de norma colombiana marcada abajo como "aplica / puede aplicar / no claro" requiere confirmación con un abogado sanitario o consulta directa a INVIMA (alimentos) y al ICA (producción primaria vegetal). Jurisdicción: productor en Tenjo (Cundinamarca) que vende a Bogotá, pre-ingresos, primer lote sin inocular.
>
> **Niveles de evidencia usados en estas notas:**
> - **T1 — texto oficial**: artículo citado desde el normograma oficial (INVIMA / Cancillería) u organismo emisor.
> - **T2 — evidencia independiente**: literatura revisada por pares, extensión universitaria, estándar de organismo normalizador (GS1, Codex).
> - **T3 — afirmación de proveedor**: páginas de producto/marketing, directorios de software (Capterra, G2) — no verificado de forma independiente.

---

## ¿Qué software usan realmente las granjas de setas? (dedicado, genérico, hojas de cálculo)

### Takeaway
No existe un software de setas maduro y dominante: lo que hay son (a) plataformas dedicadas muy jóvenes o en lista de espera, (b) ERPs genéricos configurados (Odoo, Dynamics 365), (c) software agrícola genérico tipo Farmbrite a ~USD 29/mes, y (d) hojas de cálculo y papel, que las fuentes de extensión universitaria consideran perfectamente legítimas para una operación pequeña. No encontré ninguna tasa de adopción independiente para pequeños productores de setas.

### Cited Findings

**Plataformas dedicadas a setas (todas T3, afirmaciones de proveedor)**
- Gros.farm vincula cada ciclo de cultivo a una sala, estanterías y un lote de compost o de bloques, y registra especie, cepa, lote de compost/bloque, fecha de llenado, técnico responsable y rendimiento real por ciclo — [gros.farm, Mushroom Farm Management Software](https://gros.farm/en-in/mushroom-farm-management-software) (T3).
- GrowOS se describe con seguimiento por lote, escaneo de código QR, visibilidad de inventario en tiempo real e informes de trazabilidad para compradores; su sitio invita a inscribirse en una lista de espera, es decir, **no pude confirmar que el producto esté disponible** — [growos-blog, Batch tracking on mushroom farms](https://growos-blog.pages.dev/blog/batch-tracking-mushroom-farms/) (T3, producto no confirmado como disponible).
- RaftLabs no vende producto sino desarrollo a medida; su propuesta es "un registro de lote que sigue el cultivo madre, el spawn, el sustrato y cada flush", con la contaminación rastreable hasta el lote de sustrato o el lote de spawn — [RaftLabs, Mushroom Farm Management](https://www.raftlabs.com/services/mushroom-farm-management) (T3).
- Penn State tiene registrada una invención, "Cropsmarts", aplicación web y móvil para agricultura comercial de setas; el listado no trae cifras de adopción — [Penn State Invent, Cropsmarts](https://invent.psu.edu/ip_item/cropsmarts-web-and-mobile-application-to-support-commercial-mushroom-agriculture) (T2 por la fuente, pero sin datos).

**ERPs y plataformas genéricas**
- Un integrador de Odoo describe un módulo de setas con rastreo de contaminación y seguimiento de flushes, registrando el peso de cosecha del 1.º, 2.º y 3.º flush contra el lote de sustrato original — [SerpentCS, Odoo ERP for Mushroom Farming](https://www.serpentcs.com/industries/odoo-erp-mushroom-farming-industry) (T3).
- Velosio combina Dynamics 365 Business Central con SilverLeaf y enfatiza gestión de sustrato, inventario y planificación de producción, sin detalle de trazabilidad por lote — [Velosio](https://www.velosio.com/market-focus/agribusiness/mushroom-farm-management-software/) (T3).
- Farmsoft es una herramienta genérica de trazabilidad alimentaria con lot tracking y gestión de retiros; una reseña en Capterra señala que nunca se ha usado en una granja de setas, de modo que su ajuste al cultivo de hongos no está demostrado — [Capterra, Farmsoft reviews](https://www.capterra.com/p/154152/farmsoft-post-harvest/reviews/) (T3 + reseña de usuario).

**Precio y capacidad offline**
- Farmbrite: precio de entrada ~USD 29/mes (plan "Crop Grower Essentials" USD 29/mes o USD 290/año; "Crop Grower Premium" USD 59/mes); su propia página de precios menciona "secure online & offline farm record keeping", es decir soporte offline como característica estándar — [Farmbrite pricing](https://farmbrite.com/pricing); [Capterra, Farmbrite pricing](https://www.capterra.com/p/136765/Farmbrite/pricing/) (T3).
- Un agregador (Spotsaas) es atípico y cita USD 15/mes facturado anualmente, y lista una app móvil offline — [Spotsaas, Farmbrite pricing](https://www.spotsaas.com/product/farmbrite/pricing) (T3, contradice las otras listas de precio).
- Tend: G2 indica que "Tend has not provided pricing information for this product or service"; Capterra lista un precio inicial de USD 7 flat rate/mes basado en pocas reseñas. **Fuentes en conflicto / precio no confirmado**; no verifiqué si Tend funciona offline — [G2, Tend pricing](https://www.g2.com/products/tend/pricing); [Capterra, Tend](https://www.capterra.com/p/156371/Tend/) (T3).

**Hojas de cálculo y papel: evidencia independiente**
- Penn State Extension señala que muchos registros en granjas pequeñas se llevan todavía por el método tradicional en papel, y que muchos negocios muy exitosos siguen con lápiz y papel — [Penn State Extension, Record keeping is necessary](https://extension.psu.edu/record-keeping-is-necessary) (T2).
- University of Maryland Extension: el mejor sistema es el que el productor realmente va a usar — una libreta en el campo, una hoja de Excel o una app de teléfono — [UMD Extension, Start record keeping today](https://extension.umd.edu/resource/start-record-keeping-today) (T2).
- Cornell Small Farms: si no necesitas emitir facturas y tienes una operación relativamente simple y pequeña, una hoja de cálculo como esta puede servirte bien durante muchos años — [Cornell Small Farms, Record keeping](https://smallfarms.cornell.edu/resources/guide-to-farming/record-keeping/) (T2).
- Wisconsin Extension: no existe un "mejor" sistema de registro para todas las situaciones; recomienda juzgar las opciones por los informes de gestión que producen, y publica plantillas de registro para pequeños productores de frutas y hortalizas — [UW Extension, Recordkeeping templates for small-scale fruit and vegetable growers](https://farms.extension.wisc.edu/articles/recordkeeping-instructions-and-templates-for-small-scale-fruit-and-vegetable-growers) (T2).
- FarmRaise (proveedor) admite que para una granja pequeña con finanzas simples Excel puede ser suficiente — [FarmRaise, Farm management software vs spreadsheets](https://www.farmraise.com/blog/farm-management-software-vs-spreadsheets-which-is-right-for-you) (T3, concesión en contra de su propio interés comercial, lo que la hace algo más creíble).
- Un propietario de granja pequeña citado en Farm and Dairy estima que el software agrícola de punta cuesta de cientos a miles de dólares, inasequible para operaciones pequeñas — [Farm and Dairy](https://www.farmanddairy.com/?p=236647) (T2/T3, testimonio individual).

### Inferences
- El mercado de software específico para setas está en fase temprana y dominado por marketing; ninguna de las plataformas dedicadas que encontré tiene evidencia independiente de uso real por pequeños productores. Para Setas de la Peña esto refuerza la decisión de herramienta propia: no hay un producto obvio que comprar y descartar la construcción interna.
- El conjunto de campos que Gros.farm y RaftLabs publicitan (especie/cepa, lote de sustrato o bloque, fecha de llenado, operario, rendimiento por flush, contaminación atribuida al lote de spawn o de sustrato) converge entre proveedores independientes entre sí, lo que sugiere que es el modelo de datos de facto del sector aunque cada fuente sea T3.
- Farmbrite a USD 29/mes define el "precio de referencia" contra el que se juzga el costo de oportunidad de construir en casa: la herramienta propia solo se justifica si aporta la formulación de sustrato y el modelo bloque→flush, que es exactamente lo que el software agrícola genérico no tiene.

### Gaps
- No encontré ninguna tasa de adopción independiente (encuesta, estudio de extensión, censo) de software por pequeños productores de setas, ni en Colombia ni en general.
- No pude verificar si Gros.farm, GrowOS u Odoo funcionan sin conexión; ninguna fuente lo afirma. La única capacidad offline documentada por proveedor es la de Farmbrite.
- No encontré precios públicos de Gros.farm ni de los módulos de setas de Odoo.
- No encontré literatura revisada por pares sobre adopción de software agrícola por pequeños productores colombianos.

---

## Modelo de datos de un lote de cultivo: identificadores, linaje spawn→bloque→flush→cosecha→venta, división y agrupación

### Takeaway
Ninguna fuente que pude verificar publica un esquema de datos completo para setas; lo que sí está estandarizado es el nivel aguas abajo (GS1: GTIN para el artículo comercial, lote/batch como AI 10, GLN para ubicaciones, SSCC para unidades logísticas) y, en Colombia, el contenido mínimo del plan de trazabilidad que exige el ICA (unidad productiva, producto, lote, fecha de cosecha, número de cajas por lote). El tratamiento de bloques divididos y cosechas agrupadas no aparece resuelto explícitamente en ninguna fuente que haya alcanzado.

### Cited Findings
- El ICA exige "Implementar un plan de trazabilidad del proceso de producción", y el plan debe cubrir la unidad productiva, el producto, el lote, "La fecha de cosecha" y "El número de cajas de cada lote" (Res. 30021 de 2017, Anexo I, num. 9) — [Normograma INVIMA, Resolución ICA 30021 de 2017](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_ica_30021_2017.htm) (T1). **Este es el conjunto mínimo de campos legalmente nombrado más cercano a un "modelo de datos de lote" para un productor primario colombiano.**
- El ICA exige además registros de "Trazabilidad que permita conocer el histórico, ubicación y trayectoria del producto" (Anexo I, num. 10.1.5) y de "Aplicación e inventario de fertilizantes y plaguicidas" (num. 10.1) — misma fuente (T1).
- Definición colombiana de lote en alimentos: "Cantidad determinada de unidades de un alimento de características similares fabricadas o producidas" (Res. 2674 de 2013, Art. 3) — [Normograma INVIMA, Resolución 2674 de 2013](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm) (T1).
- Definición colombiana de lote en rotulado, que introduce el criterio de **clave de producción**: un conjunto de unidades de características similares, elaboradas en condiciones esencialmente iguales, "que se identifican por tener el mismo código o clave de producción" (Res. 5109 de 2005, Art. 3) — [Normograma INVIMA, Resolución 5109 de 2005](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minproteccion_5109_2005.htm) (T1).
- GS1: "The GS1 Global Traceability Standard Version 2 also defines the essential pieces of information that have to be collected, recorded and shared to ensure one step up, one step down traceability", según la guía GS1 de frutas y hortalizas frescas — [GS1, Fresh Fruit and Vegetable Traceability Guideline](https://gs1.org/standards/fresh-fruit-and-vegetable-traceability-guideline/current-standard) (T2).
- GS1 describe su guía de productos frescos como guía de mejores prácticas para productores, empacadores, distribuidores, minoristas y operadores de food service: "This document serves as a best practice guide to implementing traceability in the Fresh Fruit and Vegetable (Produce) Industry" — [GS1 ref, fruit-veg guideline](https://ref.gs1.org/guidelines/fruit-veg) (T2).
- Un documento norteamericano de mejores prácticas de la industria hortofrutícola (grupo de trabajo CPMA/PMA) recomienda codificar GTIN y número de lote juntos en un código de barras UCC.EAN-128 a nivel de caja y de centro de distribución, y contiene una sección titulada "Model 1: One Up / One Down" — [CPMA, Traceability Best Practices (archivado)](https://webarchive.library.unt.edu/eot2008/20090117024838/http://www.cpma.ca/pdf/IndustryTech/TraceabilityBestPractices.pdf) (T2, pero **documento antiguo**; no representa la guía GS1 vigente).
- En carne y aves, cada caja se identifica con un GTIN y un número de lote que vincula el producto con el lote original del que provino; cuando no existe número de lote, puede usarse una "lot control date" — [Supermarket News, Tracing Meat & Poultry](https://www.supermarketnews.com/grocery-technology/tracing-meat-poultry) (T3, prensa sectorial; útil solo como analogía).

### Inferences
- El modelo de datos mínimo defendible para Setas de la Peña se deriva de dos fuentes T1 combinadas: el plan de trazabilidad del ICA (unidad productiva, producto, lote, fecha de cosecha, cajas por lote) más la definición de lote de la Res. 5109 ("misma clave de producción"). Esto implica que **el "lote" debe definirse por condiciones de producción esencialmente iguales**, no por conveniencia de la app: bloques inoculados el mismo día, con el mismo spawn y la misma fórmula de sustrato, forman un lote legítimo.
- El linaje spawn→bloque→flush→cosecha→venta no está exigido por ninguna norma colombiana que haya verificado; es una decisión agronómica y de calidad interna. Lo que la norma sí ancla es el eslabón cosecha→lote→caja→cliente.
- Para bloque dividido y cosecha agrupada, la lectura conservadora de la definición de lote es: una cosecha agrupada que mezcla varios lotes de producción crea un nuevo lote **cuyo registro debe listar todos los lotes madre**; de lo contrario se pierde el "paso hacia atrás". Esto es inferencia mía, no texto citado.

### Gaps
- La guía GS1 de frutas y hortalizas (ref.gs1.org/guidelines/fruit-veg) se sirve como PDF binario que no pude convertir a texto, así que **no pude citar textualmente los Key Data Elements ni los Critical Tracking Events específicos para productos frescos**. El informe no debe atribuir KDE/CTE concretos a GS1 sin abrir ese PDF. (El archivo quedó descargado en el entorno de la sesión en `/root/.claude/projects/-home-user-Setas-de-la-Pena/a83ffd7b-244d-5455-b6c2-6e373993f91f/tool-results/webfetch-1798730610137-di3f8n.pdf`, pero no lo procesé.)
- No encontré ninguna fuente, normativa ni estándar, que trate explícitamente la división de un bloque de cultivo o la agrupación de cosechas de varios bloques. Es un vacío real en la literatura accesible.
- No encontré una convención de codificación de lotes específica para setas (p. ej. un formato recomendado tipo AAAAMMDD-CEPA-NN).
- No verifiqué si GS1 Colombia (LOGYCA) publica guía hortofrutícola local ni los costos de prefijo GTIN para un productor pequeño.

---

## Trazabilidad "un paso atrás, un paso adelante": qué exige en la práctica

### Takeaway
En Colombia la exigencia textual de trazabilidad bidireccional está en la Res. 2674 de 2013 Art. 19 num. 2, anclada al lote y a la fecha, y se complementa con el registro por lote del num. 3. Codex (CXG 60-2006) aporta la definición y el marco de principios, con la advertencia explícita de que la trazabilidad "es una herramienta, no un objetivo" y no mejora por sí sola la inocuidad.

### Cited Findings
- **Colombia, texto operativo**: "A partir del lote, fecha de vencimiento o fabricación se debe garantizar la trazabilidad hacia adelante y hacia atrás" (Res. 2674 de 2013, Art. 19, num. 2). El mismo numeral exige que cada envase muestre de forma visible, legible e indeleble la fábrica productora y el lote, y que "No se aceptará el uso de adhesivos para declarar esta información" — [Normograma INVIMA, Res. 2674 de 2013](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm) (T1).
- **Registro por lote**: "De cada lote debe llevarse un registro, legible y con fecha de los detalles pertinentes" de elaboración, procesamiento y producción; los registros se conservan por un período que excede la vida útil del producto pero, salvo necesidad específica, "no se conservarán más de dos años" (Res. 2674 de 2013, Art. 19, num. 3) — misma fuente (T1).
- **Nota importante**: la Res. 2674 de 2013 **no define "trazabilidad"** en su artículo 3 de definiciones; el término aparece solo en el Art. 19 num. 2 — misma fuente (T1).
- **Codex, definición**: capacidad de seguir el movimiento de un alimento a través de etapas especificadas de producción, procesamiento y distribución — "The ability to follow the movement of a food through specified stage(s) of production, processing and distribution" (CXG 60-2006) — [FAO/Codex, CXG 060e](https://www.fao.org/input/download/standards/10603/CXG_060e.pdf) (T2).
- **Codex, principio de proporcionalidad y de herramienta**: la trazabilidad "does not in itself improve food safety outcomes unless it is combined with appropriate measures and requirements"; la autoridad competente debe describir claramente "the purpose, objectives and specifications of the traceability/product tracing tool"; y el sistema no debe ser "more trade restrictive than necessary" — misma fuente (T2). Existe texto oficial en español: [CAC/GL 60-2006, Principios para la rastreabilidad](https://www.inavirtual.ed.cr/pluginfile.php/2858571/mod_resource/content/14/assets/principios-para-la-rastreabilidad-cacgl-60-2006.pdf) (T2, copia no oficial de un tercero).
- **Codex en revisión**: CXG 60-2006 está en proceso de revisión propuesta por el Comité sobre Sistemas de Inspección y Certificación de Importaciones y Exportaciones de Alimentos (CCFICS), con grupo de trabajo electrónico; los materiales que encontré son de 2023 y no pude confirmar el estado actual — [FAO/Codex, CCFICS Traceability invitation 2023](https://www.fao.org/fileadmin/user_upload/codexalimentarius/invitations/CCIFCS_Traceability_invitation_2023.pdf) (T2).
- **Retención de registros, lado ICA**: "Los archivos de estos registros se conservarán por lo menos dos años posterior a la expedición del certificado" (Res. ICA 30021 de 2017, Anexo I, num. 11) — [Normograma INVIMA, Res. ICA 30021 de 2017](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_ica_30021_2017.htm) (T1).

### Inferences
- Campos mínimos para hacer posible un retiro de producto fresco, derivados de los textos citados (no de una lista única publicada): identificador de lote; fecha de producción/cosecha; producto y cepa; unidad productiva; cantidad y número de cajas; cliente y fecha de entrega de cada caja (paso adelante); e identidad y lote de los insumos de entrada — spawn y sustrato (paso atrás, exigido por el inventario de insumos del ICA y por el principio general del Art. 19 num. 2).
- Las dos normas colombianas coinciden en un horizonte de retención de **dos años**, lo que da una regla de diseño clara para la app: los registros de lote deben ser recuperables y exportables durante al menos dos años.
- El principio de proporcionalidad de Codex es el argumento formal para que una granja con un lote y sin empleados no construya un sistema de trazabilidad de nivel industrial: Codex mismo advierte contra sistemas más restrictivos de lo necesario.

### Gaps
- No encontré ninguna norma colombiana específica de trazabilidad de productos frescos equivalente a la FSMA 204 de EE. UU. (Food Traceability Rule). Una fuente de proveedor afirma que las setas están dentro del alcance de FSMA 204 (KDEs y CTEs), pero es una página de glosario comercial y no la verifiqué contra el texto de la FDA — [growos-blog](https://growos-blog.pages.dev/blog/batch-tracking-mushroom-farms/) (T3, **no verificado; relevante solo si se exporta a EE. UU.**).
- No abrí el texto completo del GS1 Global Traceability Standard v2, así que no puedo enumerar sus elementos de información obligatorios con cita textual — [GS1 GTS](https://gs1.org/standards/gs1-global-traceability-standard) (pendiente).
- No pude confirmar el estado actual de la revisión de CXG 60-2006.

---

## Colombia: qué normas de INVIMA e ICA aplican a setas comestibles frescas

### Takeaway
La conclusión más consecuente de toda la investigación: **las setas frescas sin transformación están exceptuadas de registro, permiso o notificación sanitaria** por el Art. 37 num. 1 de la Res. 2674 de 2013, que exceptúa expresamente "los alimentos naturales que no sean sometidos a ningún proceso de transformación" incluyendo frutas y hortalizas frescas — y además el num. 3 exceptúa los alimentos "de uso exclusivo de la industria o del sector gastronómico", que es exactamente el canal restaurantes. Aun así, las obligaciones de BPM/registros del cuerpo de la 2674 y las de BPA del ICA no desaparecen con esa excepción.

### Cited Findings

**Resolución 2674 de 2013 (Minsalud) — [texto oficial](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm) (T1)**
- Expedida el 22/07/2013, publicada en Diario Oficial No. 48.862 del 25 de julio de 2013; "Por la cual se reglamenta el artículo 126 del Decreto-ley 019 de 2012 y se dictan otras disposiciones" — [INVIMA, biblioteca Res. 2674](https://www.invima.gov.co/biblioteca/resolucion-2674-2013-requisitos-sanitarios-alimentos) (T1/T2).
- **Art. 1 (objeto)**: "establecer los requisitos sanitarios que deben cumplir las personas naturales y/o jurídicas" que fabrican, procesan, almacenan, transportan, distribuyen o comercializan alimentos (T1).
- **Art. 2 (ámbito)**: aplica en todo el territorio nacional; el parágrafo exceptúa únicamente el sistema de carne: "Se exceptúa de la aplicación de la presente resolución el Sistema Oficial de Inspección, Vigilancia y Control de la Carne" (T1).
- **Art. 3 (definiciones)**: *Alimento*: "Todo producto natural o artificial, elaborado o no, que ingerido aporta al organismo humano los nutrientes y la energía". *Lote*: "Cantidad determinada de unidades de un alimento de características similares fabricadas o producidas". *Buenas prácticas de manufactura*: "Son los principios básicos y prácticos generales de higiene en la manipulación, preparación, elaboración". El mismo artículo define los tres niveles de autorización: **registro sanitario** para alimento de alto riesgo en salud pública, **permiso sanitario** para riesgo medio y **notificación sanitaria** para menor riesgo (T1).
- **Art. 37 (obligatoriedad y excepciones)**: todo alimento que se expenda directamente al consumidor debe obtener NSA, PSA o RSA según su riesgo. Excepciones: (1) "Los alimentos naturales que no sean sometidos a ningún proceso de transformación", entre ellos granos, frutas y hortalizas frescas y miel; (2) alimentos de origen animal crudos, refrigerados o congelados sin transformación; (3) **"alimentos y materias primas de uso exclusivo de la industria o del sector gastronómico"**; (4) alimentos para San Andrés y Providencia (Ley 915 de 2004) (T1).
- **Art. 26 num. 4 (abastecimiento de agua, dentro del plan de saneamiento)**: los establecimientos "deben tener documentado el proceso de abastecimiento de agua", describiendo fuente, tratamientos, tanque de almacenamiento, distribución, limpieza y controles fisicoquímicos y microbiológicos, con sus registros. El plan de saneamiento debe estar escrito y disponible para la autoridad sanitaria, con procedimientos, cronogramas, registros, listas de chequeo y responsables (T1).
- **Art. 27 (almacenamiento, distribución, transporte y comercialización)**: las operaciones deben evitar a) la contaminación y la alteración, b) la proliferación de microorganismos indeseables, c) el deterioro o daño del envase o embalaje (T1).
- **Art. 28 (almacenamiento)**: num. 1 control de primeras entradas–primeras salidas y retiro de producto obsoleto; num. 2 "La temperatura de congelación debe ser de -18oC o menor" y los registros de temperatura y humedad deben revisarse a intervalos regulares; num. 3 insumos, materias primas y producto terminado claramente identificados con registros de uso, procedencia, calidad y tiempo de vida; num. 4 estibas con "separación mínima de 60 centímetros con respecto a las paredes perimetrales", sobre palés limpios elevados al menos 15 cm del piso; num. 7 plaguicidas y desinfectantes etiquetados, en áreas separadas e identificadas (T1).
- **Art. 18 num. 3.1 (refrigeración)**: "Mantener los alimentos a temperaturas de refrigeración no mayores de 4oC +/-2oC" (T1).
- **Art. 29 num. 2 (transporte)**: los alimentos y materias primas "que por su naturaleza requieran mantenerse refrigerados o congelados" deben conservar esa condición durante el transporte (T1).
- **Art. 35 num. 3**: exige desinfectar frutas y hortalizas que se consuman en restaurantes — obligación del restaurante, no del productor (T1).
- **Art. 22 num. 2**: deben existir manuales, instrucciones y guías que describan equipos, procesos y procedimientos (T1).
- Modificaciones conocidas: el Art. 37 fue modificado por la **Resolución 3168 de 2015** según la ficha del INVIMA — [INVIMA, biblioteca](https://www.invima.gov.co/biblioteca/resolucion-2674-2013-reglamentacion-articulo-126-decreto-ley-019-2012) (T1/T2). *Nota de precisión*: la ficha del INVIMA dice que la 3168 de 2015 modifica el Art. 37, mientras que otro resumen de la misma búsqueda lo atribuye al mismo artículo 37 con contenido distinto; **verificar el texto de la Res. 3168 de 2015 antes de citar su alcance**.
- Minsalud publicó una evaluación ex post de la Res. 2674 de 2013 y documentos de respuesta a comentarios en los que indica que las observaciones se tendrán en cuenta "de cara a la actualización de la Resolución 2674 de 2013" — [Minsalud, Evaluación ex post](https://www.minsalud.gov.co/Normativa/SiteAssets/Paginas/analisis-de-impacto-normativo/Evaluación%20ex%20post%20de%20la%20Resolución%202674%20de%202013.pdf) (T1). No pude confirmar si esa actualización ya se expidió.

**Resolución ICA 30021 de 2017 — [texto oficial](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_ica_30021_2017.htm) (T1)**
- Expedida el 28 de abril de 2017, Diario Oficial No. 50.224 del 5 de mayo de 2017 (T1).
- **Art. 1 (objeto)**: "Establecer los requisitos para la certificación en buenas prácticas agrícolas en producción primaria" de vegetales y otras especies para consumo humano (T1).
- **Art. 2 (campo de aplicación, modificado por Res. 82394 de 2020)**: aplica a "las personas naturales o jurídicas que posean a cualquier título, cultivos vegetales en producción primaria" que deseen certificar su predio en BPA (T1).
- **Art. 3.11**: *Producción primaria* "Incluye todas las etapas desde la siembra hasta cosecha de frutas y vegetales". **Art. 3.15**: *Vegetales* "Un producto vegetal se refiere a las plantas, partes de las plantas, productos y subproductos vegetales" (T1).
- **Carácter voluntario**: el texto no declara obligatoria la certificación; el Art. 4 se dirige a productores que "deseen certificar el predio productor en buenas prácticas agrícolas", lo que implica solicitud voluntaria (T1).
- **Trámite**: solicitud escrita en formulario 3-189 ante la Gerencia Seccional o la ventanilla única del ICA, con soportes de propiedad/posesión/tenencia (Art. 4.2) y plano del predio (Art. 4.4) (T1). Un documento del ICA confirma el formulario 3-189 ante la Gerencia Seccional de la jurisdicción del predio, aunque proviene de una versión anterior — [ICA, circular BPA](https://www.ica.gov.co/areas/agricola/inocuidad/bpa/7-circular-ica20212006274.aspx) (T1, versión posiblemente desactualizada).
- **Art. 4.6 (agua)**: "Análisis microbiológico de aguas provenientes de las fuentes utilizadas en las labores del predio", con vigencia no mayor a un año (T1).
- **Anexo I num. 4.2**: las fuentes de agua deben evaluarse con "análisis microbiológicos y fisicoquímicos de acuerdo a su uso, mínimo una vez al año"; **Anexo I num. 11.2** exige resultados de laboratorio conformes al Decreto 3930 de 2010 (T1).
- **Anexo I num. 1.6**: "Área de acopio de productos cosechados, el cual debe ser techado" (T1).
- **Insumos**: los insumos deben estar registrados ante el ICA (Anexo I, 7.2 y 8) y el material de propagación provenir de viveros registrados (Anexo I, 6.1) (T1).
- La Res. 30021 derogó la Res. 20009 de 2016 (Art. 15); la **Res. 82394 de 2020** modificó los artículos 2, 3, 4, 12 y 14 de la 30021, manteniendo vigentes las demás disposiciones — [Normograma INVIMA, Res. ICA 82394 de 2020](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_ica_82394_2020.htm) (T1).
- Existe un **proyecto de resolución del ICA de 2024** para establecer requisitos de certificación BPA en producción primaria de cultivos agrícolas en diversas modalidades; no encontré evidencia de que haya sido expedido — [RedJurista, pr_ica_0021aj_2024](https://www.redjurista.com/Compilaciones2018/tablas_ProyectosNormas/2024/07/05/pr_ica_0021aj_2024.pdf) (T2/T3, proyecto, **no vigente hasta confirmar**).

**Rotulado — Resolución 5109 de 2005 — [texto oficial](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minproteccion_5109_2005.htm) (T1)**
- Expedida el 29/12/2005, vigente desde el 13/01/2006, Diario Oficial No. 46.150 — [INVIMA, biblioteca Res. 5109](https://www.invima.gov.co/biblioteca/resolucion-005109-2005-requisitos-rotulado-alimentos) (T1/T2).
- **Art. 1 (objeto)**: cubre "los requisitos que deben cumplir los rótulos o etiquetas de los envases o empaques de alimentos para consumo humano" (T1).
- **Art. 2 (campo de aplicación)**: aplica "a los rótulos o etiquetas con los que se comercialicen los alimentos para consumo humano envasados o empacados", nacionales o importados, bajo los capítulos arancelarios que lista. **Hallazgo importante: el Art. 2 NO contiene una exclusión general para frutas y hortalizas frescas ni para productos sin transformación.** Las frutas y hortalizas frescas aparecen solo en el Art. 5.6.3(g)(1), que las exime del **marcado de fecha**: "Frutas y hortalizas frescas, incluidas las papas que no hayan sido peladas, cortadas o tratadas de otra forma análoga". El Art. 11 exime por separado a productos que no pueden portar rótulo físicamente y a unidades pequeñas cuya cara mayor sea menor de 10 cm² (T1). **Esto contradice la creencia común (y una guía municipal) de que el producto fresco está exento de rotulado.**
- **Art. 3**: *Alimento envasado*: "Todo alimento envuelto, empaquetado o embalado previamente, listo para ofrecerlo al consumidor o para fines de hostelería" (T1). Nótese que la definición incluye expresamente la hostelería, es decir, el canal restaurantes.
- **Información obligatoria (Art. 5)**: nombre del alimento que refleje su naturaleza verdadera (5.1); lista de ingredientes, salvo alimentos de un solo ingrediente — "La lista de ingredientes deberá figurar en el rótulo" (5.2); contenido neto "declararse en unidades del sistema métrico (Sistema Internacional)" (5.3); nombre y dirección del fabricante, envasador o reenvasador (5.4.1) y datos del importador cuando aplique (5.4.3); identificación del lote (5.5); marcado de fecha — "la fecha de vencimiento y/o la fecha de duración mínima" (5.6.1); condiciones especiales de conservación de las que dependa la validez de la fecha (5.6.4); instrucciones de uso (5.7); número de registro sanitario cuando se requiera (5.8). El país de origen no está en el Art. 5: aparece en el Art. 12(5) para materias primas y en el parágrafo del Art. 11 (T1).
- **Identificación del lote (Art. 5.5)**: 5.5.1 exige que cada envase lleve, de forma visible, legible e indeleble — "Cada envase deberá llevar grabada o marcada de cualquier modo, pero de forma visible, legible e indeleble" — identificación de fecha de producción o fabricación, fecha de vencimiento, fecha de duración mínima, planta productora y lote. 5.5.2 exige que la palabra "Lote" o la letra "L" acompañe el código o indique dónde aparece (T1).
- **Nota de estructura**: el propio texto advierte que los requisitos generales de rotulado están en el Art. 4, no en el Art. 5 (T1).
- El **Art. 4 de la Res. 5109 fue modificado por la Resolución 557 de 2022** (Diario Oficial No. 52.000 del 7 de abril de 2022) — [Normograma INVIMA, Res. 557 de 2022](https://normograma.invima.gov.co/normograma/docs/pdf/resolucion_minsaludps_0557_2022.pdf) (T1). **No leí el texto de la 557 de 2022; su alcance debe verificarse antes de diseñar una etiqueta.**
- El rotulado nutricional y frontal se rige aparte por la **Resolución 810 de 2021** (T1/T2, referencia de la búsqueda; no leí su texto ni sus exenciones).
- Una guía municipal (Cajicá) lista excepciones de rotulado para frutas y hortalizas frescas, productos sin transformación y materias primas, pero **no da número de artículo y contradice lo que encontré en el texto oficial del Art. 2** — [Guía práctica para revisar rotulados, Alcaldía de Cajicá](https://www.cajica.gov.co/docdown/archi/2026/Instructivo/GU%C3%8DA%20PR%C3%81CTICA%20PARA%20REVISAR%20ROTULADOS%20EN%20ALIMENTOS.pdf) (T3, **no confiable frente al texto oficial**).

### Tabla de aplicabilidad (lectura del investigador, no asesoría legal)

| Norma | ¿Aplica a setas frescas de Setas de la Peña? | Confianza | Base citada |
|---|---|---|---|
| Res. 2674 de 2013, cuerpo de BPM (Arts. 1, 2, 6, 18, 19, 22, 26–29) | **Aplica** si se realiza acondicionamiento/empaque; el Art. 2 solo exceptúa el sistema de carne | Alta | Art. 2 parágrafo (T1) |
| Res. 2674 de 2013, Art. 37 (RSA/PSA/NSA) | **No aplica** — doble excepción: num. 1 (alimento natural sin transformación) y num. 3 (uso exclusivo del sector gastronómico) | Alta para el num. 1; alta para num. 3 en el canal restaurantes | Art. 37 nums. 1 y 3 (T1) |
| Res. 2674 de 2013, Art. 19 num. 2 y 3 (lote, trazabilidad bidireccional, registro por lote) | **Puede aplicar** — el Art. 19 está en el capítulo de envasado/embalado; si se empaca, aplica; si se vende a granel sin envasar, no claro | Media | Art. 19 (T1) |
| Res. 2674 de 2013, Art. 18 num. 3.1 (≤4 °C ±2) y Art. 29 num. 2 (cadena de frío en transporte) | **Aplica** si el producto requiere refrigeración por su naturaleza | Media-alta | Arts. 18, 29 (T1) |
| Res. ICA 30021 de 2017 (certificación BPA) | **Voluntaria**, no obligatoria según el texto; pero define el estándar documental que un comprador exigente pedirá. **No claro si "vegetales" cubre hongos**, que taxonómicamente no son plantas: Art. 3.15 define producto vegetal como "plantas, partes de las plantas, productos y subproductos vegetales" | Baja en cuanto a cobertura de hongos — **consultar al ICA** | Arts. 1–4, Anexo I (T1) |
| Res. 5109 de 2005 (rotulado de envasados) | **Aplica si el producto se vende envasado o empacado**, incluida la hostelería (definición de "alimento envasado" en Art. 3). El Art. 2 no exime al producto fresco; solo el Art. 5.6.3(g)(1) exime del marcado de fecha | Media-alta, con la salvedad de la Res. 557 de 2022 no leída | Arts. 1–3, 5, 11 (T1) |
| Res. 810 de 2021 (rotulado nutricional y frontal) | **No claro** — no leí su campo de aplicación ni sus exenciones | Baja | — |
| Decreto 1500 de 2007 | **No aplica** — regula la cadena de la carne; además la Res. 2674 Art. 2 parágrafo exceptúa el sistema oficial de inspección de la carne | Alta por razonamiento, pero **no leí el texto del Decreto 1500** | Res. 2674 Art. 2 parágrafo (T1) |
| Res. 2115 de 2007 (agua potable) | **Aplica como referencia de calidad** del agua usada en lavado/nebulización y en el plan de saneamiento del Art. 26 num. 4 de la 2674 | Media-alta | ver sección de agua |

### Inferences
- La combinación del Art. 37 num. 1 y num. 3 hace que el canal restaurantes sea **el canal de menor carga regulatoria** para arrancar: setas frescas sin transformar, destinadas al sector gastronómico, caen en dos excepciones independientes del régimen de registro sanitario. Vender al consumidor final en empaque y con marca es lo que empieza a cargar obligaciones de rotulado.
- La obligación que **no** desaparece con la excepción del Art. 37 es la de BPM y registros: el Art. 2 solo exceptúa el sistema de carne, de modo que quien almacena, transporta o comercializa alimentos queda dentro del ámbito aunque su producto no requiera registro sanitario.
- La ambigüedad taxonómica de "vegetales" en la Res. ICA 30021 es un riesgo real y barato de resolver: una consulta escrita al ICA Cundinamarca determina si un predio de hongos puede certificarse en BPA o si no hay figura aplicable. Hasta esa respuesta, cualquier afirmación en el sentido de que las BPA del ICA "aplican a setas" es especulativa.

### Gaps
- **No leí** el texto de: Resolución 3168 de 2015, Resolución 557 de 2022, Resolución 810 de 2021, Decreto 1500 de 2007, Decreto 3930 de 2010 ni Resolución ICA 82394 de 2020. Sus alcances exactos quedan sin verificar y el informe no debe parafrasearlos de memoria.
- El texto de la Res. 2674 que leí se corta en el inicio del Art. 42 en la primera lectura; no revisé los artículos finales (régimen sancionatorio, vigencias, transitorios).
- No encontré **ninguna** norma, guía o concepto de INVIMA o ICA específico para hongos comestibles cultivados. Es un vacío que debería confirmarse por consulta directa (petición formal / concepto técnico).
- No pude confirmar si la actualización de la Res. 2674 anunciada por Minsalud ya se expidió.
- No investigué requisitos municipales de Bogotá (Secretaría Distrital de Salud) ni concepto sanitario para transporte de alimentos, que suelen pedirse en la práctica a proveedores de restaurantes.

---

## Agua potable para lavado y nebulización

### Takeaway
La norma de referencia es la Res. 2115 de 2007, cuyo Art. 11 exige ausencia total de E. coli y coliformes totales en 100 cm³, y cuyo Art. 9 num. 2 fija cloro residual libre entre 0,3 y 2,0 mg/L. La Res. 2674 (Art. 26 num. 4) obliga a documentar todo el proceso de abastecimiento de agua con sus registros, y el ICA (Art. 4.6) exige análisis microbiológico con vigencia máxima de un año.

### Cited Findings
- **Res. 2115 de 2007, Art. 11 (características microbiológicas)**: "Las características microbiológicas del agua para consumo humano deben enmarcarse dentro de los siguientes valores máximos". Cuadro No 5: filtración por membrana "0 UFC/100 cm3" para coliformes totales y para E. coli; enzima sustrato "< de 1 microorganismo en 100 cm3"; sustrato definido "0 microorganismo en 100 cm3"; presencia-ausencia "Ausencia en 100 cm3". Parágrafo 2: "Ninguna muestra de agua para consumo humano debe contener E.coli en 100 cm3 de agua, independientemente del método de análisis utilizado" — [Normograma INVIMA, Res. 2115 de 2007](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minproteccion_2115_2007.htm) (T1).
- **Art. 9 num. 2 (cloro residual libre)**: el valor aceptable en cualquier punto de la red "deberá estar comprendido entre 0,3 y 2,0 mg/L" (T1).
- **Características físicas (Capítulo II)**: color aparente máximo 15 UPC; olor y sabor "Aceptable"; turbiedad máximo 2 UNT (T1).
- El Art. 1 de la Res. 2115 **no es un artículo de objeto** sino de definiciones: "ARTÍCULO 1o. DEFINICIONES. Para los efectos de la presente resolución, se adoptan las siguientes definiciones" (T1).
- El IRCA (Índice de Riesgo de la Calidad del Agua) asigna un puntaje de riesgo a cada característica física, química o microbiológica que incumpla los valores aceptables de la resolución — [Normograma, Res. 2115](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minproteccion_2115_2007.htm) (T1).
- **Prestadores rurales**: la Res. 2115 de 2007 aplica a prestadores en general, mientras que la **Resolución 622 de 2020** aplica a prestadores rurales — (T2, referencia encontrada en la búsqueda; **no leí su texto** y no sé si cambia los valores para un predio en Tenjo).
- **Obligación documental en alimentos**: "deben tener documentado el proceso de abastecimiento de agua" con fuente, tratamientos, tanque, distribución, limpieza y controles fisicoquímicos y microbiológicos, con sus registros (Res. 2674 de 2013, Art. 26 num. 4) — [Normograma, Res. 2674](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm) (T1).
- **Obligación en producción primaria**: "Análisis microbiológico de aguas provenientes de las fuentes utilizadas en las labores del predio", vigencia no mayor a un año (Res. ICA 30021, Art. 4.6); evaluación de fuentes con análisis microbiológicos y fisicoquímicos "mínimo una vez al año" (Anexo I, 4.2); resultados conformes al Decreto 3930 de 2010 (Anexo I, 11.2) — [Normograma, Res. ICA 30021](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_ica_30021_2017.htm) (T1).

### Inferences
- Requisito citable para la app: un registro anual de análisis de agua (fecha de muestreo, laboratorio, fuente muestreada, resultados de E. coli y coliformes, vigencia hasta +12 meses) y, si hay cloración, un registro periódico de cloro residual libre con el rango 0,3–2,0 mg/L como criterio de aceptación. Ambos campos derivan directamente de texto oficial, no de interpretación.
- Como el agua usada en nebulización entra en contacto directo con el producto, lo conservador es tratarla bajo el criterio de potable (0 E. coli en 100 cm³) y no bajo un criterio de agua de riego.

### Gaps
- Ninguna de las normas que leí dice explícitamente qué calidad de agua exige la **nebulización** de un cuarto de fructificación, a diferencia del lavado. Es una laguna normativa real y amerita consulta.
- No leí la Resolución 622 de 2020 (prestadores rurales) ni el Decreto 3930 de 2010 (usos del agua), ambos potencialmente determinantes para un predio con fuente propia en Tenjo.
- No encontré valores de referencia colombianos específicos para agua de uso agrícola en contacto con producto cosechado.

---

## Cadena de frío post-cosecha y vida útil de shiitake fresco

### Takeaway
La literatura converge en que la temperatura es la palanca principal: ~1–3 días a 20–25 °C, 5–7 días a 0–2 °C, ~8 días en refrigeración, con HR recomendada de 85–95 % y temperatura baja pero **por encima de 0 °C** para evitar daño por frío. La norma colombiana, por su parte, no fija vida útil: fija 4 °C ±2 como temperatura de refrigeración y exige registros de temperatura revisados a intervalos regulares.

### Cited Findings

**Literatura (T2)** — todas desde la revisión [Frontiers in Nutrition 2024, melatonina y calidad post-cosecha de shiitake](https://www.frontiersin.org/journals/nutrition/articles/10.3389/fnut.2024.1348235/full) ([versión PMC](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10987784/)):
- Vida útil a temperatura ambiente (20–25 °C): aproximadamente 1 a 3 días (la revisión lo cita a su ref. 7).
- A 0–2 °C: 5 a 7 días (ref. 7).
- "Refrigeración": alrededor de 8 días, sin especificar temperatura (ref. 7).
- A 16 °C con HR > 90 %: 14 a 18 días, en su Tabla 2 (ref. 60). **La revisión no reconcilia esta cifra con la de 1–3 días a temperatura ambiente; es una contradicción interna que el informe debe señalar y no promediar.**
- Temperatura recomendada: baja y estable, por encima de 0 °C; por debajo de 0 °C puede producirse daño por frío (ref. 40).
- Humedad relativa: 85–95 % reduce la transpiración y la pérdida de agua (ref. 43).
- Firmeza: cayó de 17,3 N a ~13 N tras 16 días a 4 °C (ref. 41).
- Pérdida de peso a 4 °C: 0,07 % a los 2 días, 0,27 % a los 7 días, 0,49 % a los 12 días (ref. 17; la revisión **no afirma** que estas cifras sean específicas de shiitake).
- Umbral de deterioro: los hongos se consideran deteriorados con 5 % de pérdida de agua respecto a la masa fresca original (ref. 44); para *Pleurotus eryngii* el umbral es 3,41 % (ref. 45).
- Respiración del shiitake fresco: 640,8 mg kg⁻¹ h⁻¹ a 10 °C (ref. 38).
- Pérdidas de calidad principales: decoloración/pardeamiento, reducción de humedad, degradación del sabor, cambios de textura y agotamiento de nutrientes (ref. 8), más aumento de recuentos microbianos (sin fuente citada en el resumen).
- Un estudio coreano (Kim et al., Mycobiology, 2023) recomienda temperatura baja y estable por encima de 0 °C, y señala que la combinación de baja temperatura y alta humedad ayuda a preservar la frescura; a 5 °C los fenoles totales del píleo aumentaron tras dos semanas pero se aceleró el deterioro del cuerpo fructífero, y la ergotioneína declinó a lo largo del almacenamiento, de forma más marcada a 5 °C tras cuatro semanas — [Mycobiology / KoreaScience](https://koreascience.kr/article/JAKO202306481945948.page) (T2).
- El envasado en atmósfera modificada se describe como alternativa para conservar la calidad de setas frescas — [Frontiers 2024](https://www.frontiersin.org/journals/nutrition/articles/10.3389/fnut.2024.1348235/full) (T2).

**Normativa colombiana (T1)** — desde [Res. 2674 de 2013](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minsaludps_2674_2013.htm):
- Art. 18 num. 3.1: "Mantener los alimentos a temperaturas de refrigeración no mayores de 4oC +/-2oC".
- Art. 28 num. 2: los registros de temperatura y humedad deben revisarse a intervalos regulares.
- Art. 28 num. 1: control de primeras entradas–primeras salidas y retiro periódico de producto obsoleto o fuera de especificación.
- Art. 28 num. 3: insumos, materias primas y productos terminados claramente identificados, con registros de uso, procedencia, calidad y **tiempo de vida**.
- Art. 29 num. 2: mantener la refrigeración durante el transporte para alimentos que por su naturaleza lo requieran.
- Res. 5109 de 2005 Art. 5.6.1 exige fecha de vencimiento y/o de duración mínima en envasados, y Art. 5.6.4 exige declarar la condición especial de conservación de la que dependa la validez de esa fecha; frutas y hortalizas frescas están exentas del marcado de fecha por Art. 5.6.3(g)(1) — [Normograma, Res. 5109](https://normograma.invima.gov.co/normograma/compilacion/docs/resolucion_minproteccion_5109_2005.htm) (T1).

### Inferences
- Lo que la normativa pide documentar, combinando Arts. 18, 28 y 29 de la 2674, es: temperatura de la cámara/nevera con revisión a intervalos regulares, humedad relativa, identificación del producto con su tiempo de vida declarado, rotación FIFO y mantenimiento de la cadena de frío en el transporte a Bogotá. Es decir, **un log de temperatura con sello de tiempo y un campo de vida útil por lote** son requisitos derivables de texto oficial, no opcionales de diseño.
- La vida útil que Setas de la Peña puede declarar de forma defendible para shiitake fresco refrigerado está en el orden de 5–8 días; declarar más exigiría validación propia. Ninguna fuente colombiana fija la vida útil: es responsabilidad del productor, lo que convierte el registro histórico de la app (temperatura vs. días vs. deterioro observado) en la **única** evidencia con la que se podría sustentar una declaración ante un comprador o la autoridad.
- La métrica de pérdida de peso (umbral de deterioro 5 % de la masa fresca) es un indicador operativo barato y medible con una balanza: un campo de "peso de control" por lote permitiría validar vida útil empíricamente sin laboratorio.

### Gaps
- Las cifras de días de vida útil provienen todas de una sola revisión que las atribuye a terceros; **no verifiqué las fuentes primarias** (sus refs. 7, 40, 41, 43, 44, 45, 60) y la propia revisión contiene una contradicción interna (1–3 días a 20–25 °C vs. 14–18 días a 16 °C).
- No encontré estudios post-cosecha de shiitake realizados en Colombia, en altitud de sabana de Bogotá, ni con la logística local.
- No encontré literatura sobre vida útil del shiitake en función de la cepa ni del flush de procedencia (1.º vs. 2.º vs. 3.º), que sería lo más útil para decidir qué flush vender fresco y cuál deshidratar.
- No leí la sección final de la revisión de Frontiers (quedaron ~134.000 de 234.000 caracteres sin leer), donde podría haber tablas adicionales de condiciones de almacenamiento.

---

## Qué copiar de las herramientas existentes y qué es sobrecarga para una granja de un lote y sin empleados

### Takeaway
Vale la pena copiar exactamente lo que los tres proveedores de setas coinciden en registrar y lo que la norma colombiana nombra textualmente; es sobrecarga todo lo que existe para coordinar personas, compradores múltiples o auditorías que esta granja todavía no tiene. El principio de proporcionalidad de Codex y el consenso de extensión universitaria ("el mejor sistema es el que se usa") dan respaldo citable a esa poda.

### Cited Findings
- Campos que los proveedores de setas coinciden en registrar, de forma independiente entre sí: especie y cepa, lote de sustrato/bloque, fecha de llenado o inoculación, operario, rendimiento real por ciclo — [gros.farm](https://gros.farm/en-in/mushroom-farm-management-software) (T3); un registro de lote que va del cultivo madre al spawn, al sustrato, a la incubación, a la fructificación y a cada flush, con contaminación atribuible al lote de sustrato o de spawn — [RaftLabs](https://www.raftlabs.com/services/mushroom-farm-management) (T3); peso de cosecha del 1.º, 2.º y 3.º flush contra el lote de sustrato original — [SerpentCS/Odoo](https://www.serpentcs.com/industries/odoo-erp-mushroom-farming-industry) (T3).
- Funciones de nivel "empresa" que las mismas fuentes ofrecen: informes de trazabilidad para compradores y escaneo QR — [GrowOS](https://growos-blog.pages.dev/blog/batch-tracking-mushroom-farms/) (T3); gestión de retiros y lot tracking de grado industrial — [Farmsoft/Capterra](https://www.capterra.com/p/154152/farmsoft-post-harvest/reviews/) (T3); planificación de producción e inventario multi-sala — [Velosio](https://www.velosio.com/market-focus/agribusiness/mushroom-farm-management-software/) (T3).
- Un guía para productores señala que no se necesita software para empezar, pero que la consistencia sí importa, lo que sugiere que una hoja de cálculo o un sistema de etiquetas simple es un primer paso razonable — [growos-blog](https://growos-blog.pages.dev/blog/batch-tracking-mushroom-farms/) (T3, concesión contraria a su interés comercial).
- Codex: la trazabilidad "does not in itself improve food safety outcomes unless it is combined with appropriate measures and requirements", y el sistema no debe ser "more trade restrictive than necessary" — [FAO/Codex CXG 060e](https://www.fao.org/input/download/standards/10603/CXG_060e.pdf) (T2).
- Wisconsin Extension: no hay un "mejor" sistema de registro; júzguense las opciones por los informes de gestión que producen — [UW Extension](https://farms.extension.wisc.edu/articles/recordkeeping-instructions-and-templates-for-small-scale-fruit-and-vegetable-growers) (T2).
- Cornell: si no se necesita emitir facturas y la operación es simple y pequeña, una hoja de cálculo puede servir bien durante años — [Cornell Small Farms](https://smallfarms.cornell.edu/resources/guide-to-farming/record-keeping/) (T2).
- Penn State: muchos negocios muy exitosos siguen llevando registros en papel — [Penn State Extension](https://extension.psu.edu/record-keeping-is-necessary) (T2).

### Requisitos nombrados y citables para la app (derivados de texto oficial, T1)

Cada uno con su fuente; estos son los que se pueden defender ante un comprador o una autoridad, a diferencia de los que vienen de proveedores.

| # | Requisito | Fuente (T1) |
|---|---|---|
| R1 | Cada lote tiene un identificador de lote visible, legible e indeleble en el envase, junto con la identificación de la planta productora; **no se admiten adhesivos** para esa información | Res. 2674/2013 Art. 19 num. 2 |
| R2 | A partir del lote y la fecha, el sistema debe permitir trazabilidad hacia adelante y hacia atrás | Res. 2674/2013 Art. 19 num. 2 |
| R3 | Registro por lote, legible y fechado, de los detalles de producción; conservado más allá de la vida útil y en general no más de dos años | Res. 2674/2013 Art. 19 num. 3 |
| R4 | Registro de temperatura y humedad de almacenamiento, revisado a intervalos regulares; refrigeración ≤4 °C ±2 | Res. 2674/2013 Arts. 28 num. 2 y 18 num. 3.1 |
| R5 | Control FIFO y retiro de producto obsoleto o fuera de especificación | Res. 2674/2013 Art. 28 num. 1 |
| R6 | Identificación de insumos, materias primas y producto terminado con registros de uso, procedencia, calidad y **tiempo de vida** | Res. 2674/2013 Art. 28 num. 3 |
| R7 | Proceso de abastecimiento de agua documentado: fuente, tratamientos, tanque, distribución, limpieza y controles fisicoquímicos y microbiológicos con sus registros | Res. 2674/2013 Art. 26 num. 4 |
| R8 | Análisis microbiológico de agua con vigencia no mayor a un año; evaluación de fuentes mínimo una vez al año | Res. ICA 30021/2017 Art. 4.6 y Anexo I num. 4.2 |
| R9 | Agua: 0 E. coli y 0 coliformes totales en 100 cm³; cloro residual libre 0,3–2,0 mg/L si se clora | Res. 2115/2007 Arts. 11 y 9 num. 2 |
| R10 | Plan de trazabilidad que registre unidad productiva, producto, lote, fecha de cosecha y número de cajas por lote | Res. ICA 30021/2017 Anexo I num. 9 |
| R11 | Inventario y aplicación de fertilizantes y plaguicidas; insumos con registro ICA | Res. ICA 30021/2017 Anexo I nums. 10.1, 7.2, 8 |
| R12 | Retención de registros de trazabilidad: al menos dos años | Res. ICA 30021/2017 Anexo I num. 11; y Res. 2674/2013 Art. 19 num. 3 (tope de dos años) |
| R13 | Si el producto se vende envasado: nombre del alimento, contenido neto en unidades SI, nombre y dirección del fabricante/envasador, identificación del lote con la palabra "Lote" o la letra "L", y condiciones especiales de conservación. Exento del marcado de fecha por ser producto fresco | Res. 5109/2005 Arts. 5.1, 5.3, 5.4.1, 5.5.1, 5.5.2, 5.6.3(g)(1), 5.6.4 |
| R14 | Mantener la cadena de frío durante el transporte a Bogotá para producto que lo requiera por su naturaleza | Res. 2674/2013 Art. 29 num. 2 |

### Inferences
- **Vale la pena copiar** (coincidencia entre proveedores independientes + utilidad agronómica): el registro de lote que encadena spawn → fórmula de sustrato → bloque → flush → cosecha, con rendimiento por flush y contaminación atribuida al lote de spawn o de sustrato. Es precisamente el eje que el software agrícola genérico no tiene y que justifica construir en casa; además es la única forma de responder "¿por qué este lote rindió menos?" con datos.
- **Vale la pena copiar también**: el campo de fecha de llenado/inoculación y el de operario (aunque hoy haya una sola persona, cuesta cero y es lo que convierte un registro en auditable); la identificación explícita de la sala/estantería (equivalente a la "unidad productiva" que exige el ICA); y el registro de temperatura/humedad, que es a la vez requisito normativo (R4) y variable agronómica.
- **Es sobrecarga hoy**: informes de trazabilidad para compradores y escaneo QR (un comprador, pedidos conocidos por nombre); gestión formal de retiros con flujos de aprobación; planificación de producción multi-sala; roles y permisos de usuario; integraciones ERP y contabilidad; GTIN/SSCC y códigos GS1 (ningún comprador restaurante los exige y el prefijo GS1 tiene costo recurrente). Nada de esto está exigido por ninguna norma colombiana que haya verificado.
- **La capacidad offline no es un lujo**: es la condición para que los registros exigidos por R3, R4 y R10 se capturen en el momento del evento y no se reconstruyan después, que es la forma habitual en que un registro pierde valor probatorio. Es también la única característica offline documentada entre todos los productos revisados (Farmbrite), lo que la vuelve un diferenciador real de la herramienta propia.
- **Criterio de poda defendible**: un campo entra a la app solo si (a) aparece en la tabla R1–R14 con fuente T1, (b) alimenta una decisión agronómica concreta, o (c) cuesta esencialmente cero capturarlo en el mismo formulario. Todo lo demás espera al segundo empleado o al segundo cliente. El respaldo citable para este criterio es el principio de proporcionalidad de Codex y el consenso de extensión universitaria de que el mejor sistema es el que efectivamente se usa.

### Gaps
- No encontré ninguna evaluación independiente de la usabilidad en campo de las apps de setas (tiempo por registro, tasa de abandono), ni estudios de diseño de formularios para captura en invernadero. Todo lo disponible es marketing.
- No encontré el costo de un prefijo GS1 en Colombia (LOGYCA) para un productor de este tamaño, que sería el dato que cierra la decisión sobre GTIN.
- No hay evidencia independiente de que el escaneo QR mejore nada en una granja de un solo lote; la única afirmación a favor es de un proveedor con producto en lista de espera.
- No investigué si los restaurantes de Bogotá exigen contractualmente certificaciones o fichas técnicas a sus proveedores de producto fresco, que es lo que en la práctica determinaría si hace falta más que el mínimo normativo.

---

## Puntos que requieren abogado o consulta formal a INVIMA/ICA

1. **¿Un cultivo de hongos cabe dentro de "vegetales" para efectos de la Res. ICA 30021 de 2017?** El Art. 3.15 define producto vegetal como "plantas, partes de las plantas, productos y subproductos vegetales", y los hongos no son plantas. Sin respuesta, no se sabe si el predio puede certificarse en BPA ni bajo qué figura se registra. **Consulta al ICA Cundinamarca.**
2. **¿La excepción del Art. 37 num. 3 de la Res. 2674 ("uso exclusivo de la industria o del sector gastronómico") cubre la venta directa a restaurantes por un productor primario?** La lectura literal sugiere que sí, pero es la excepción de la que depende todo el modelo de negocio inicial. **Concepto a INVIMA.**
3. **¿Se exige rotulado completo de la Res. 5109 cuando el producto se entrega empacado a un restaurante?** La definición de "alimento envasado" incluye "fines de hostelería" y el Art. 2 no exime al producto fresco, lo que apunta a que sí. Falta además leer la Res. 557 de 2022, que modificó el Art. 4.
4. **Alcance de la Res. 810 de 2021** (rotulado nutricional y frontal) sobre producto fresco empacado.
5. **Qué calidad de agua se exige para la nebulización** del cuarto de fructificación, donde el agua contacta directamente el cuerpo fructífero. Ninguna norma leída lo resuelve.
6. **Requisitos distritales de Bogotá** (Secretaría Distrital de Salud) para transporte de alimentos y concepto sanitario del vehículo.
7. **Si la actualización anunciada de la Res. 2674 de 2013 ya se expidió**, lo que podría cambiar varios de los artículos citados en R1–R14.
