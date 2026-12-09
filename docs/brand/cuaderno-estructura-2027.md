# El cuaderno · Estructura de la obra y reglas de actualización

2 de diciembre de 2026 · Director creativo (Claude) · Sustituye al [calendario editorial del 1.er trimestre de 2027](calendario-editorial-2027-q1.md) · Ejecuta las decisiones S-2, S-3 y S-7 del [brief D1](brief-web-2027-q1.md) §7 · Texto de la primera versión: [`cuaderno-contenido-v1.md`](cuaderno-contenido-v1.md) · **Estado: propuesto, pendiente de aprobación de Sebastián.**

**Resumen.** El cuaderno pasa a ser una obra completa en `/cuaderno`, con 14 capítulos estables: siete siguen las etapas del cultivo, tres son transversales (medir, laboratorio, fallos) y cuatro van a la cocina (tres especies y la altitud). Cada capítulo existe desde la versión 1, aunque esté casi vacío, y dice qué se sabe, con qué estado y qué queda «por documentar cuando ocurra». No hay calendario: un capítulo cambia solo cuando un hito queda registrado en `knowledge_base/` o en Setas OS. A 1 de diciembre de 2026 hay 0 lotes; ningún capítulo afirma cosecha, disponibilidad, clientes, precio ni cata propia.

## 1. Decisiones de partida (Sebastián, 2 dic 2026)

| ID | Decisión | Lo que implica para el cuaderno |
|---|---|---|
| S-2 | Página nueva `/cuaderno` | El cuaderno vive en su página. `especies/shiitake.html#registro` queda para los registros de lote de Setas OS, como dice el comentario de `pilot-log.js`, y enlaza al cuaderno |
| S-3 | Se puede publicar el estado del proyecto (autoclave, receta del piloto, cepa sin identificar, laboratorio, fallos), siempre con su estado. Fuera: precios, márgenes y proveedores por nombre | Los capítulos de cultivo publican cifras de proceso con su estado. No se nombra a quien vende el spawn ni a quien escribió la guía de formulación. DEC-020 (margen) y las cifras de precio de DEC-022 no entran |
| S-7 | Cadencia por hitos, no semanal | No hay fechas de publicación. Se actualiza cuando hay un hito (§4) |
| Nuevo criterio | «No dependamos tanto de entradas de cuaderno, armemos mejor un cuaderno completo» | Obra navegable con capítulos fijos que se completan; no es un blog ni una lista cronológica |

## 2. Forma de la obra

- **Una página, `/cuaderno`,** con índice al principio y un ancla por capítulo (`/cuaderno#esterilizar`). Si un capítulo supera unas 1.200 palabras, se propone pasarlo a subpágina (`/cuaderno/esterilizar`); en la v1 ninguno llega.
- **Cada capítulo tiene siempre la misma cabecera:** número y título; una línea de qué trata; **estado del capítulo** en palabra (ver abajo); **revisado el** (fecha en que se releyó la KB para ese capítulo).
- **Estado del capítulo** (rótulo editorial, no es un estado del dato):
  - **Abierto:** el capítulo ya tiene contenido propio publicable.
  - **En espera:** solo puede decir qué está previsto y qué falta; el hito que lo abre no ha ocurrido.
- **Dentro del capítulo:** texto corrido de 2 a 4 párrafos; después, una lista de **hitos** con el formato de la guía §6, «Registro»: fecha → hito → estado en palabra (medido, observado, estimado, por confirmar) → qué sigue pendiente → fuente. Al final, **«Por documentar cuando ocurra»**: la lista de hitos que faltan, sin fecha.
- **Historia visible:** cuando un dato cambia de estado (por ejemplo, de «por confirmar» a «medido»), el hito anterior no se borra: se añade el nuevo con su fecha. El capítulo «Registro de cambios» del final recoge cada versión de la obra.
- **Fuentes:** al pie de la página, numeradas una sola vez para toda la obra (`#fuente-1`…), con el sistema `<sup>[n]</sup>`. Las nuevas se añaden al final; nunca se renumeran.
- **Fuentes internas.** Los documentos de la base de conocimiento se citan como en `cultivo.html` [7]: «Documentación de Setas de la Peña · DEC-033 (1 dic 2026)», con el identificador del documento y su fecha. Si se enlazan o no al repositorio lo decide Sebastián (N-3, §7).

## 3. Capítulos

Columnas: **Fuentes y hitos** = de dónde sale cada dato (rutas relativas a este documento). **Hoy (v1)** = lo que ya se puede publicar con estado. **Espera a** = el hito que lo amplía (§4).

### Parte I · El cultivo, por etapa

| N.º · ancla | Capítulo | Qué contiene | Fuentes y hitos | Hoy (v1) | Espera a |
|---|---|---|---|---|---|
| 1 · `#punto-de-partida` | Punto de partida | Dónde y en qué fase está el proyecto; por qué empieza por el shiitake; qué especies son solo de cocina | [`CURRENT_OPERATIONS.md`](../../knowledge_base/CURRENT_OPERATIONS.md) «Fase actual»; [DEC-013](../../knowledge_base/DECISIONS.md) y su enmienda del 8 nov | **Abierto.** Preproducción, 0 lotes (por confirmar); shiitake especie de arranque; melena y eryngii en la cocina, sin cultivo previsto; ciclo de 90–150 días (estimado) | H-05 inoculación (cambia «0 lotes») |
| 2 · `#cepa` | La cepa y el inóculo | Qué micelio se usará, qué se sabe de él y qué se pregunta antes de comprar | [DEC-019](../../knowledge_base/DECISIONS.md); [DEC-021](../../knowledge_base/DECISIONS.md) sin nombres; [`03_spawn/grain_spawn.md`](../../knowledge_base/03_spawn/grain_spawn.md); matriz G4 de [`operational_commissioning.md`](../../knowledge_base/06_operations/operational_commissioning.md) | **Abierto.** Cepa no identificada, clase térmica desconocida (por confirmar); qué medirá el piloto; cuestionario previo a otros productores; spawn de shiitake aún no recibido (por confirmar) | H-01 recepción del spawn; H-04 pureza y vigor (G4); H-12 respuesta de un productor |
| 3 · `#sustrato` | El sustrato | De qué se alimenta el shiitake en el piloto y qué falta verificar | [DEC-033](../../knowledge_base/DECISIONS.md); [`02_substrates/shiitake_pellets_microlote_receta_v1.md`](../../knowledge_base/02_substrates/shiitake_pellets_microlote_receta_v1.md) (DOC-0127) | **Abierto.** Receta aprobada: pellets de madera dura 80 % y salvado de trigo 20 % en base seca, cal 1 %, 60 % de humedad, 10 % de spawn; 30 bloques de 2,0 kg (por confirmar: aprobada, sin preparar) | H-03 primer sustrato preparado con humedad y pH medidos; H-11 revisión de DEC-033 |
| 4 · `#esterilizar` | Esterilizar a unos 2.600 m | Por qué el sustrato se esteriliza, con qué equipo y qué demuestra cada prueba | Registro visual [DOC-0100](../../knowledge_base/05_equipment/visual_records/autoclave_all_american_1941x_2026-07-14.md) (observado, 14 jul); `CURRENT_OPERATIONS.md`, actualización del 1 dic; matriz G1–G5 de `operational_commissioning.md` | **Abierto.** Equipo identificado (observado); comisionamiento declarado completo, registros G1–G5 sin incorporar (por confirmar); a esta altitud la presión no garantiza por sí sola la temperatura | H-02 fichas de cierre de G1–G5 |
| 5 · `#incubar` | Incubar | Qué pasa entre la inoculación y el bloque colonizado; qué se mide y qué no | DEC-033 (parámetro piloto de aire); [DEC-023](../../knowledge_base/DECISIONS.md) (sin sondas de núcleo); [`06_operations/piloto_shiitake_incubacion_protocolo.md`](../../knowledge_base/06_operations/piloto_shiitake_incubacion_protocolo.md) (DOC-0123); DEC-019 (qué caracteriza el piloto) | **En espera.** Puede decir qué está previsto: aire a 22 °C ± 0,5 como parámetro piloto (por confirmar), sin sondas de núcleo, superficies medidas a mano | H-05 inoculación; H-06 colonización; H-07 pardeamiento |
| 6 · `#fructificar` | Fructificar | Cómo se pasa del bloque a la seta y qué condiciones faltan por fijar | `CURRENT_OPERATIONS.md` «Especificación ambiental del lote 1» (todas las variables «pendiente»); [DEC-002](../../knowledge_base/DECISIONS.md); [DEC-025](../../knowledge_base/DECISIONS.md) | **En espera.** Puede decir qué está pendiente (temperatura, inducción, humedad, CO₂, luz, criterio de cosecha) y que el choque frío no se presume obligatorio | H-08 inducción; H-09 primordios |
| 7 · `#cosechar` | Cosechar y registrar | Cuándo se cosecha, qué se medirá en cada lote y cómo se registra | `CURRENT_OPERATIONS.md` (criterio de cosecha pendiente); [DEC-022](../../knowledge_base/DECISIONS.md) «Medición», sin precios; [DEC-030](../../knowledge_base/DECISIONS.md); Cornell, citada en `cultivo.html` [6] | **En espera.** Puede decir qué se medirá por lote (kg cosechados, kg vendibles, merma, vida útil: por medir) y la referencia de Cornell sobre la apertura del sombrero | H-10 primera cosecha |

### Parte II · Transversales

| N.º · ancla | Capítulo | Qué contiene | Fuentes y hitos | Hoy (v1) | Espera a |
|---|---|---|---|---|---|
| 8 · `#medir` | Medir el ambiente | Qué instrumentos hay, cuál se cree y por qué; lecturas cuando existan | [L-001](../../knowledge_base/LESSONS_LEARNED.md); [DEC-003](../../knowledge_base/DECISIONS.md); DEC-002; `CURRENT_OPERATIONS.md` «Reconciliación de sensores» y tabla de lecturas (vacía) | **Abierto.** L-001 (medido); sensores declarados y fotografiados el 11 nov, sin prueba eléctrica (observado / por confirmar); sin lecturas publicadas | H-13 lecturas de referencia registradas; H-14 sensores comisionados |
| 9 · `#laboratorio` | El laboratorio | Dónde se trabajará en limpio y por qué | [DEC-014](../../knowledge_base/DECISIONS.md); [`04_facility/home_rnd_lab.md`](../../knowledge_base/04_facility/home_rnd_lab.md) | **Abierto.** Recinto limpio previsto en Bogotá, en diseño y sin construir (por confirmar). Sin plano ni dirección | H-15 laboratorio construido o levantamiento métrico |
| 10 · `#fallos` | Fallos y lecciones | Lo que salió mal, contado con causa, acción y prevención (voz §4) | [`LESSONS_LEARNED.md`](../../knowledge_base/LESSONS_LEARNED.md); `CURRENT_OPERATIONS.md` «Incidentes activos» | **Abierto.** L-001 en formato causa, acción, prevención; ningún incidente activo a 1 dic | H-16 incidente o lección nueva |

### Parte III · La cocina, por especie

Los capítulos de cocina no repiten las fichas: resumen lo esencial y enlazan a ellas y a los recetarios, donde están las fuentes completas.

| N.º · ancla | Capítulo | Qué contiene | Fuentes | Hoy (v1) | Espera a |
|---|---|---|---|---|---|
| 11 · `#shiitake` | Shiitake | Corte (sombrero en láminas, pie al caldo), cocción completa, guardar sin lavar; dos recetas de entrada; relación con los capítulos de cultivo | `especies/shiitake.html` [2], [3], [4], [11]; `recetas.html` | **Abierto.** Perfil de referencia, no cata propia; recetas en desarrollo | H-10 primera cosecha (cata y calibre propios); H-17 receta probada |
| 12 · `#melena-de-leon` | Melena de león | Prensar y dorar; tajadas gruesas; limpiar sin remojo | `especies/melena-de-leon.html` [1], [4], [10], [13]; DEC-013, enmienda | **Abierto.** Sin cultivo previsto: no hay cepa, sustrato, ciclo ni fecha | H-17 receta probada; H-18 decisión de producción de melena |
| 13 · `#eryngii` | Eryngii | Medallones dorados por tandas; pie y sombrero | `especies/eryngii.html` [2], [4], [11]; DEC-013, enmienda | **Abierto.** Lámina del cuaderno, sin cultivo ni aviso | H-17 receta probada |
| 14 · `#altitud` | Cocinar a unos 2.600 m | Por qué los caldos tardan más en la Sabana; la cocción completa del shiitake | NMSU, guía E-215 (fuente nueva, verificada el 2 dic 2026); ANSES, citada en `especies/shiitake.html` [3] | **Abierto.** Punto de ebullición cerca de 90 °C (estimado, cálculo propio sobre NMSU) | — |

### Cierre

| Ancla | Sección | Contenido |
|---|---|---|
| `#cambios` | Registro de cambios | Una línea por versión: fecha, capítulos cambiados, hito que lo motivó |
| `#fuentes` | Fuentes | Lista única y numerada |

## 4. Hitos que actualizan el cuaderno

Un hito solo cuenta cuando su registro existe: una entrada en `CURRENT_OPERATIONS.md`, `DECISIONS.md`, `LESSONS_LEARNED.md`, una ficha de cierre en `operational_commissioning.md` o un registro de lote en Setas OS (DEC-032, Sistema 2). Una conversación o una foto sin registro no basta.

| ID | Hito | Registro que lo prueba | Capítulos | Qué cambia |
|---|---|---|---|---|
| H-01 | Recepción del spawn de shiitake | Lote, fecha de elaboración, fecha y condición de recepción en `CURRENT_OPERATIONS.md` (DEC-019) | 2, 1 | «Aún no recibido» pasa a la fecha de recepción (observado) |
| H-02 | Cierre de G1–G5 del esterilizador | Ficha de cierre de cada requisito en `operational_commissioning.md` | 4 | Cada prueba con su resultado; el capítulo cita presión, temperatura de producto y tiempo medidos |
| H-03 | Primer sustrato preparado | Pesos reales, humedad y pH medidos (DOC-0128) | 3 | Las cifras de la receta se acompañan de las medidas |
| H-04 | Pureza y vigor del spawn (G4) | Ficha G4 | 2 | Resultado del ensayo; la cepa sigue «no identificada» salvo que el proveedor la informe |
| H-05 | Inoculación del lote 1 | Lote creado en Setas OS y en `CURRENT_OPERATIONS.md` «Lotes activos» | 1, 5, y `#registro` de la ficha de shiitake | «0 lotes» cambia; el capítulo 5 pasa a «Abierto». El código de lote no se muestra como texto (voz §3) |
| H-06 | Colonización completa | Días desde inoculación, por bloque | 5 | Días hasta colonizar (medido) |
| H-07 | Inicio del pardeamiento | Observación registrada por bloque | 5 | Fecha y proporción de bloques (observado) |
| H-08 | Inducción | Método y fecha registrados | 6 | El capítulo 6 pasa a «Abierto» |
| H-09 | Primordios | Observación registrada | 6 | Fecha (observado) |
| H-10 | Primera cosecha | Registro de cosecha en Setas OS con kg | 7, 11, 1 | Cambia la regla de marca: entra el aviso real, el calibre y, si se registra, una nota de cata propia. Antes de publicarlo, revisar la guía §1 con Sebastián |
| H-11 | Revisión del parámetro piloto de DEC-033 | Nueva decisión o enmienda; fecha límite 1 mar 2027 | 3, 5 | Se publica lo que cambió y por qué |
| H-12 | Respuesta de un productor al cuestionario | Registro en `07_business/suppliers.md` o decisión | 2 | Solo el hecho (respuesta, criterio cumplido o no), sin nombre |
| H-13 | Lecturas de referencia registradas | Tabla de lecturas de `CURRENT_OPERATIONS.md` con fecha | 8 | Primeras lecturas con su instrumento (medido) |
| H-14 | Sensores comisionados | Prueba eléctrica y comparación registradas | 8 | Qué sensor se usa para decidir |
| H-15 | Laboratorio construido o levantado | Registro en `04_facility/` o decisión | 9 | Estado de la obra; sin plano de la casa |
| H-16 | Incidente o lección nueva | `CURRENT_OPERATIONS.md` «Incidentes» o L-00n en `LESSONS_LEARNED.md` | 10 y el capítulo de la etapa | Causa, acción, prevención |
| H-17 | Receta probada en nuestra cocina | Registro de prueba (cantidades, tiempos, rendimiento) en el recetario | 11–13 | El rótulo «pendiente de prueba» cambia solo en esa receta |
| H-18 | Decisión de producción de otra especie | Nueva decisión en `DECISIONS.md` | 1, 12 o 13 | La especie pasa de «sin cultivo previsto» a su estado nuevo |

## 5. Reglas de actualización

1. **Sin hito, no hay cambio.** No se publica nada para llenar un hueco. «Por documentar cuando ocurra» es un contenido válido.
2. **Plazo.** Cuando un hito queda registrado, el director entrega el borrador del capítulo en un máximo de 5 días hábiles; UX lo integra en una rama; revisión de marca (M4) y revisión independiente; Sebastián fusiona y despliega.
3. **Releer antes de escribir.** Antes de cada versión, releer `CURRENT_OPERATIONS.md`, `DECISIONS.md` y `LESSONS_LEARNED.md` completos, no solo el hito. Si otro dato cambió, se actualiza en la misma versión.
4. **Revisión de vigencia cada 90 días,** aunque no haya hitos. Solo se cambia la fecha «revisado el» de cada capítulo y, si algo dejó de ser cierto, el texto. Es la regla que evita que el cuaderno se quede atrás como `/cultivo` (hallazgo H6 del brief). Primera revisión: 2 de marzo de 2027, al día siguiente del límite de revisión de DEC-033.
5. **Estados.** Medido, observado, estimado o por confirmar, siempre en palabra. Una decisión aprobada sin ejecutar es «por confirmar». Una declaración del propietario sin registro adjunto es «por confirmar». Lo no medido se escribe «por medir» y nunca se completa con datos de otras fuentes.
6. **Lo que no entra (S-3):** precios, márgenes (DEC-020) y proveedores por nombre. Tampoco la dirección ni el plano de la casa de Bogotá.
7. **Fallos:** con causa, acción y prevención, centrados en el proceso y nunca en la persona (voz §3, «Cara interna», regla 3).
8. **Titulares de 6 palabras como máximo** (voz §3, regla 4; los títulos de capítulo pueden ser más cortos), sin cifras técnicas salvo la altitud como dato de lugar. Las cifras van en el cuerpo, con unidad y estado.
9. **Versión.** Cada cambio publicado sube la versión de la obra (v1, v1.1…) y añade una línea en «Registro de cambios».

## 6. Imágenes por capítulo

Solo imágenes ya publicadas en la web o encargos al diseñador. Ninguna imagen muestra una cosecha, un bloque fructificado propio ni el interior de la casa de Bogotá. Cada pie dice qué es: «Ilustración del equipo, no fotografía de la finca» o «Ilustración interpretativa», como en `/cultivo` y `/mundo-micelar`.

| Cap. | Imagen | Estado de la imagen | Encargo |
|---|---|---|---|
| Portada del cuaderno | `assets/illustrations/cultivo/registro-lote-gouache.webp` | Publicada en `/cultivo` | — |
| 1 | `assets/species-plates/shiitake.webp` (lámina) | Publicada en la ficha | — |
| 2 | `assets/illustrations/knowledge/cepas-shiitake-gouache.webp` | Publicada en `/cultivo` | — |
| 3 | `assets/illustrations/micelar/micelio-madera-grabado.webp` | Publicada en `/mundo-micelar` | — |
| 4 | `assets/illustrations/cultivo/preparacion-sustrato-gouache.webp` («Esterilizador y bolsa de sustrato») | Publicada en `/cultivo` | — |
| 5 | Provisional: `assets/illustrations/micelar/hifas-detalle-grabado.webp` | Publicada en `/mundo-micelar` | **MD-6:** gouache de la incubadora en la serie de equipos de `/cultivo` |
| 6 | `assets/illustrations/cultivo/cloudlab-844-gouache.webp` y `humedad-renovacion-aire-gouache.webp` | Publicadas en `/cultivo` | — |
| 7 | `assets/illustrations/knowledge/cosecha-shiitake-gouache.webp` | Publicada en `/cultivo`; su pie dice «Ilustraciones de especie; no representan una cosecha» y debe conservarse | — |
| 8 | `assets/illustrations/cultivo/temperatura-humedad-gouache.webp` y `medicion-co2-gouache.webp` | Publicadas en `/cultivo` | — |
| 9 | Ninguna en la v1 | — | **MD-6:** gouache de una mesa de trabajo limpio y una cabina, sin la casa ni la terraza |
| 10 | Ninguna; capítulo tipográfico a propósito | — | — |
| 11 | Lámina de shiitake + `assets/illustrations/culinary/arepa-shiitake-gouache.webp` | Aprobada (guía §6) | — |
| 12 | `assets/species-plates/melena-de-leon.webp` + `posta-melena-gouache.webp` | Gouache pendiente de MD-3; sin MD-3, solo la lámina | MD-3 |
| 13 | `assets/species-plates/eryngii.webp` + `medallones-limon-eryngii-gouache.webp` | Gouache pendiente de MD-3; sin MD-3, solo la lámina | MD-3 |
| 14 | `assets/illustrations/culinary/sopa-shiitake-gouache.webp` | Aprobada (guía §6) | — |

Cuando ocurran H-01 a H-10, la fotografía de proceso fechada sería la imagen natural de cada capítulo. Depende de S-6 y de la guía MD-4.

## 7. Decisiones nuevas para Sebastián

| ID | Decisión | Propuesta del director |
|---|---|---|
| N-1 | Navegación: si `/cuaderno` entra en la navegación principal (hoy: Las setas, Recetas, Técnicas, Cultivo). Queda abierta junto con `/restaurantes` (S-1) | Añadir «Cuaderno» como quinto elemento. `/cultivo` sigue como página de origen, más breve, y enlaza a los capítulos 1 a 8 |
| N-2 | Marcas y modelos de equipo: ¿cuentan como «proveedores por nombre»? | No nombrar a quien vende insumos (spawn, guía de formulación). Los modelos de equipo, en el cuerpo y nunca en titulares, como ya hace `/cultivo` con CLOUDLAB 844. La v1 los omite hasta que se decida |
| N-3 | Fuentes internas: ¿se enlaza el documento de la base de conocimiento o solo se cita? | Citar identificador y fecha, sin enlace, como `cultivo.html` [7]. El repositorio contiene datos que S-3 deja fuera |
| N-4 | Revisión de vigencia cada 90 días sin hito (§5, regla 4) | Sí, con la primera el 2 mar 2027 |
| N-5 | Las seis piezas de «Del mundo micelar» (M-1 a M-6 del calendario sustituido) sin cadencia fija | Publicarlas cuando la pieza y su imagen estén listas, en el bloque de UX-7, sin calendario |
